package com.talentai.messaging.service;

import com.talentai.messaging.client.IdentityServiceClient;
import com.talentai.messaging.dto.MessageDTO;
import com.talentai.messaging.dto.MessageRequest;
import com.talentai.messaging.dto.UserInfoDTO;
import com.talentai.messaging.entity.Message;
import com.talentai.messaging.entity.Conversation;
import com.talentai.messaging.entity.Participant;
import com.talentai.messaging.interceptor.TokenInterceptor;
import com.talentai.messaging.repository.MessageRepository;
import com.talentai.messaging.repository.ConversationRepository;
import com.talentai.messaging.repository.ParticipantRepository;  // ✅ AJOUTER L'IMPORT
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class MessageService {

    private final MessageRepository messageRepository;
    private final ConversationRepository conversationRepository;
    private final ParticipantRepository participantRepository;  // ✅ AJOUTER CETTE LIGNE
    private final WebSocketService webSocketService;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final IdentityServiceClient identityServiceClient;

    @Value("${kafka.topic.new-message}")
    private String newMessageTopic;

    @Value("${kafka.topic.message-read}")
    private String messageReadTopic;

    // ============================================================
    // ENVOI DE MESSAGE - AVEC AJOUT OU RÉACTIVATION DU PARTICIPANT
    // ============================================================
    @Transactional
    public MessageDTO sendMessage(MessageRequest request) {
        log.info("📤 Envoi d'un message dans la conversation: {}", request.getConversationId());

        Conversation conversation = conversationRepository.findById(request.getConversationId())
                .orElseThrow(() -> new RuntimeException("Conversation non trouvée"));

        // ✅ Vérifier si l'utilisateur est participant actif
        Participant existingParticipant = null;
        boolean isActive = false;

        for (Participant p : conversation.getParticipants()) {
            if (p.getUserId().equals(request.getSenderId())) {
                existingParticipant = p;
                isActive = p.getIsActive() != null && p.getIsActive();
                break;
            }
        }

        if (!isActive) {
            if (existingParticipant != null) {
                // ✅ L'utilisateur existe mais est inactif → le RÉACTIVER
                log.info("🔄 Réactivation du participant {} dans la conversation {}", request.getSenderId(), request.getConversationId());
                existingParticipant.setIsActive(true);
                existingParticipant.setJoinedAt(LocalDateTime.now());
                existingParticipant.setUnreadCount(0);
                participantRepository.save(existingParticipant);  // ✅ MAINTENANT ÇA MARCHE
                log.info("✅ Participant réactivé: {}", request.getSenderId());
            } else {
                // ✅ L'utilisateur n'existe pas du tout → l'ajouter
                log.warn("⚠️ L'utilisateur {} n'est pas participant à la conversation {} - Ajout automatique",
                        request.getSenderId(), request.getConversationId());

                try {
                    UserInfoDTO userInfo = identityServiceClient.getUserInfo(request.getSenderId());

                    Participant newParticipant = Participant.builder()
                            .conversation(conversation)
                            .userId(request.getSenderId())
                            .userName(userInfo != null ? userInfo.getPrenom() + " " + userInfo.getNom() : "Utilisateur")
                            .userEmail(userInfo != null ? userInfo.getEmail() : null)
                            .userAvatar(userInfo != null ? userInfo.getPhotoProfilUrl() : null)
                            .isAdmin(false)
                            .joinedAt(LocalDateTime.now())
                            .isActive(true)
                            .unreadCount(0)
                            .isOnline(false)
                            .build();

                    conversation.getParticipants().add(newParticipant);
                    conversation = conversationRepository.save(conversation);

                    log.info("✅ Utilisateur {} ajouté automatiquement à la conversation {}",
                            request.getSenderId(), request.getConversationId());

                } catch (Exception e) {
                    log.error("❌ Erreur lors de l'ajout automatique du participant: {}", e.getMessage());
                    throw new RuntimeException("L'utilisateur n'est pas participant à cette conversation et n'a pas pu être ajouté");
                }
            }
        }

        if (request.getContent() == null || request.getContent().trim().isEmpty()) {
            throw new RuntimeException("Le contenu du message ne peut pas être vide");
        }

        Message message = Message.builder()
                .conversationId(request.getConversationId())
                .senderId(request.getSenderId())
                .receiverId(request.getReceiverId())
                .content(request.getContent().trim())
                .contentType(request.getContentType() != null ? request.getContentType() : "TEXT")
                .isRead(false)
                .isDelivered(false)
                .isDeleted(false)
                .createdAt(LocalDateTime.now())
                .build();

        Message saved = messageRepository.save(message);
        log.info("💾 Message sauvegardé: {}", saved.getId());

        conversation.setLastMessage(saved.getContent());
        conversation.setLastMessageAt(saved.getCreatedAt());
        conversationRepository.save(conversation);

        for (Participant participant : conversation.getParticipants()) {
            if (!participant.getUserId().equals(request.getSenderId())) {
                int currentCount = participant.getUnreadCount() != null ? participant.getUnreadCount() : 0;
                participant.setUnreadCount(currentCount + 1);
            }
        }
        conversationRepository.save(conversation);

        MessageDTO dto = convertToDTO(saved);

        for (Participant participant : conversation.getParticipants()) {
            if (!participant.getUserId().equals(request.getSenderId())) {
                webSocketService.sendMessageToUser(
                        participant.getUserId().toString(),
                        "/queue/messages",
                        dto
                );
            }
        }

        webSocketService.sendMessageToUser(
                request.getSenderId().toString(),
                "/queue/messages",
                dto
        );

        try {
            Map<String, Object> event = new HashMap<>();
            event.put("type", "NEW_MESSAGE");
            event.put("messageId", saved.getId().toString());
            event.put("conversationId", saved.getConversationId().toString());
            event.put("senderId", saved.getSenderId().toString());
            event.put("content", saved.getContent());
            event.put("timestamp", saved.getCreatedAt().toString());
            kafkaTemplate.send(newMessageTopic, event);
            log.info("📤 Événement Kafka publié: {}", newMessageTopic);
        } catch (Exception e) {
            log.error("❌ Erreur lors de l'envoi de l'événement Kafka: {}", e.getMessage());
        }

        log.info("✅ Message envoyé et notifié: {}", saved.getId());
        return dto;
    }

    // ============================================================
    // ✅ MARQUER COMME LU - AVEC AJOUT OU RÉACTIVATION DU PARTICIPANT
    // ============================================================
    @Transactional
    public int markMessagesAsRead(UUID conversationId, UUID userId) {
        log.info("📖 Marquage des messages comme lus pour l'utilisateur: {} dans la conversation: {}", userId, conversationId);

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation non trouvée"));

        // ✅ Vérifier si l'utilisateur est déjà dans la table participants
        Participant existingParticipant = null;
        boolean isActive = false;

        for (Participant p : conversation.getParticipants()) {
            if (p.getUserId().equals(userId)) {
                existingParticipant = p;
                isActive = p.getIsActive() != null && p.getIsActive();
                break;
            }
        }

        if (!isActive) {
            if (existingParticipant != null) {
                // ✅ L'utilisateur existe mais est inactif → le RÉACTIVER
                log.info("🔄 Réactivation du participant {} dans la conversation {}", userId, conversationId);
                existingParticipant.setIsActive(true);
                existingParticipant.setJoinedAt(LocalDateTime.now());
                existingParticipant.setUnreadCount(0);
                participantRepository.save(existingParticipant);
                log.info("✅ Participant réactivé: {}", userId);
            } else {
                // ✅ L'utilisateur n'existe pas du tout → l'ajouter
                log.warn("⚠️ L'utilisateur {} n'est pas participant à la conversation {} - Ajout automatique", userId, conversationId);

                try {
                    UserInfoDTO userInfo = identityServiceClient.getUserInfo(userId);

                    Participant newParticipant = Participant.builder()
                            .conversation(conversation)
                            .userId(userId)
                            .userName(userInfo != null ? userInfo.getPrenom() + " " + userInfo.getNom() : "Utilisateur")
                            .userEmail(userInfo != null ? userInfo.getEmail() : null)
                            .userAvatar(userInfo != null ? userInfo.getPhotoProfilUrl() : null)
                            .isAdmin(false)
                            .joinedAt(LocalDateTime.now())
                            .isActive(true)
                            .unreadCount(0)
                            .isOnline(false)
                            .build();

                    conversation.getParticipants().add(newParticipant);
                    participantRepository.save(newParticipant);

                    log.info("✅ Utilisateur {} ajouté automatiquement à la conversation {}", userId, conversationId);

                } catch (Exception e) {
                    log.error("❌ Erreur lors de l'ajout automatique du participant: {}", e.getMessage());
                    return 0;
                }
            }
        }

        int updated = messageRepository.markAllAsRead(conversationId, userId, LocalDateTime.now());
        log.info("📊 {} messages marqués comme lus", updated);

        // Mettre à jour le compteur
        for (Participant participant : conversation.getParticipants()) {
            if (participant.getUserId().equals(userId)) {
                participant.setUnreadCount(0);
                participant.setLastReadAt(LocalDateTime.now());
                participantRepository.save(participant);
                log.debug("✅ Compteur réinitialisé pour l'utilisateur: {}", userId);
                break;
            }
        }

        // Notifier via WebSocket
        try {
            Map<String, Object> readEvent = new HashMap<>();
            readEvent.put("conversationId", conversationId.toString());
            readEvent.put("userId", userId.toString());
            readEvent.put("type", "MESSAGES_READ");
            readEvent.put("timestamp", LocalDateTime.now().toString());

            webSocketService.sendMessageToUser(userId.toString(), "/queue/read-receipts", readEvent);
            log.debug("📤 Événement de lecture envoyé à l'utilisateur: {}", userId);

            kafkaTemplate.send(messageReadTopic, readEvent);
        } catch (Exception e) {
            log.error("❌ Erreur lors de l'envoi de l'événement de lecture: {}", e.getMessage());
        }

        log.info("✅ {} messages marqués comme lus dans la conversation {}", updated, conversationId);
        return updated;
    }

    // ============================================================
    // RÉCUPÉRATION DES MESSAGES
    // ============================================================
    @Transactional(readOnly = true)
    public Page<MessageDTO> getMessages(UUID conversationId, int page, int size) {
        log.info("📋 Récupération des messages pour la conversation: {}", conversationId);

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Message> messages = messageRepository.findByConversationId(conversationId, pageable);

        return messages.map(this::convertToDTO);
    }

    @Transactional(readOnly = true)
    public Page<MessageDTO> getMessagesBefore(UUID conversationId, UUID beforeId, int page, int size) {
        log.info("📋 Récupération des messages avant {} pour la conversation: {}", beforeId, conversationId);

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Message> messages = messageRepository.findMessagesBefore(conversationId, beforeId, pageable);

        return messages.map(this::convertToDTO);
    }

    // ============================================================
    // SUPPRESSION
    // ============================================================
    @Transactional
    public void deleteMessage(UUID messageId, UUID userId) {
        log.info("🗑️ Suppression du message: {} par l'utilisateur: {}", messageId, userId);

        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new RuntimeException("Message non trouvé"));

        if (!message.getSenderId().equals(userId)) {
            log.error("❌ L'utilisateur {} n'est pas l'expéditeur du message {}", userId, messageId);
            throw new RuntimeException("Vous n'êtes pas autorisé à supprimer ce message");
        }

        message.setDeleted(true);
        messageRepository.save(message);

        log.info("✅ Message supprimé: {}", messageId);
    }

    // ============================================================
    // CONVERSION
    // ============================================================
    private MessageDTO convertToDTO(Message message) {
        return MessageDTO.builder()
                .id(message.getId())
                .conversationId(message.getConversationId())
                .senderId(message.getSenderId())
                .receiverId(message.getReceiverId())
                .content(message.getContent())
                .contentType(message.getContentType())
                .isRead(message.getIsRead() != null && message.getIsRead())
                .isDelivered(message.getIsDelivered() != null && message.getIsDelivered())
                .createdAt(message.getCreatedAt())
                .readAt(message.getReadAt())
                .build();
    }
}