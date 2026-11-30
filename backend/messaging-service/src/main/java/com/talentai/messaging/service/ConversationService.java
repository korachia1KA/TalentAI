package com.talentai.messaging.service;

import com.talentai.messaging.client.FileServiceClient;
import com.talentai.messaging.client.IdentityServiceClient;
import com.talentai.messaging.dto.ConversationDTO;
import com.talentai.messaging.dto.ParticipantDTO;
import com.talentai.messaging.dto.UserInfoDTO;
import com.talentai.messaging.entity.Conversation;
import com.talentai.messaging.entity.Participant;
import com.talentai.messaging.interceptor.TokenInterceptor;
import com.talentai.messaging.repository.ConversationRepository;
import com.talentai.messaging.repository.ParticipantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ConversationService {

    private final ConversationRepository conversationRepository;
    private final ParticipantRepository participantRepository;
    private final IdentityServiceClient identityServiceClient;
    private final FileServiceClient fileServiceClient;

    // ============================================================
    // RÉCUPÉRER LES CONVERSATIONS D'UN UTILISATEUR
    // ============================================================
    @Transactional(readOnly = true)
    public List<ConversationDTO> getConversationsByUserId(UUID userId) {
        log.info("📋 Récupération des conversations pour l'utilisateur: {}", userId);

        String token = TokenInterceptor.getCurrentToken();
        List<Conversation> conversations = conversationRepository.findConversationsByUserId(userId);

        for (Conversation conversation : conversations) {
            for (Participant participant : conversation.getParticipants()) {
                if (participant.getUserName() == null) {
                    try {
                        UserInfoDTO userInfo = identityServiceClient.getUserInfo(participant.getUserId());
                        if (userInfo != null) {
                            participant.setUserName(getFullName(userInfo));
                            participant.setUserEmail(userInfo.getEmail());

                            // ✅ Stocker uniquement le fileId (pas l'URL)
                            // Le frontend utilisera ce fileId pour appeler le File Service
                            participant.setUserAvatar(userInfo.getPhotoProfilFileId() != null
                                    ? userInfo.getPhotoProfilFileId().toString()
                                    : null);

                            participantRepository.save(participant);
                        }
                    } catch (Exception e) {
                        log.error("❌ Erreur récupération infos pour {}: {}", participant.getUserId(), e.getMessage());
                    }
                }
            }
        }

        return conversations.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // ============================================================
    // CRÉER UNE CONVERSATION DIRECTE
    // ============================================================
    @Transactional
    public ConversationDTO createDirectConversation(UUID userId1, UUID userId2) {
        log.info("💬 Création d'une conversation directe entre {} et {}", userId1, userId2);

        // ✅ Vérifier s'il existe une conversation
        Optional<Conversation> existing = conversationRepository.findDirectConversation(userId1, userId2);

        if (existing.isPresent()) {
            Conversation conv = existing.get();

            // ✅ Vérifier que les deux participants sont actifs
            List<UUID> participantIds = conv.getParticipants().stream()
                    .map(Participant::getUserId)
                    .collect(Collectors.toList());

            boolean bothActive = conv.getParticipants().stream()
                    .filter(p -> p.getUserId().equals(userId1) || p.getUserId().equals(userId2))
                    .allMatch(p -> p.getIsActive() != null && p.getIsActive());

            if (bothActive && participantIds.contains(userId1) && participantIds.contains(userId2)) {
                log.info("📋 Conversation existante trouvée avec 2 participants actifs: {}", conv.getId());
                return convertToDTO(conv);
            }

            // ✅ Réparer la conversation existante
            log.info("🔄 Réparation de la conversation existante: {}", conv.getId());

            String token = TokenInterceptor.getCurrentToken();

            // Réactiver les participants existants
            for (Participant p : conv.getParticipants()) {
                if ((p.getUserId().equals(userId1) || p.getUserId().equals(userId2))
                        && (p.getIsActive() == null || !p.getIsActive())) {
                    p.setIsActive(true);
                    p.setJoinedAt(LocalDateTime.now());
                    p.setUnreadCount(0);
                    participantRepository.save(p);
                    log.info("✅ Participant réactivé: {}", p.getUserId());
                }
            }

            // Ajouter les participants manquants
            if (!participantIds.contains(userId1)) {
                UserInfoDTO user1 = identityServiceClient.getUserInfo(userId1);
                String avatar1 = user1.getPhotoProfilFileId() != null
                        ? user1.getPhotoProfilFileId().toString()
                        : null;
                Participant p1 = createParticipant(conv, userId1, user1, avatar1, true);
                conv.getParticipants().add(p1);
                participantRepository.save(p1);
                log.info("✅ Participant 1 ajouté: {}", userId1);
            }

            if (!participantIds.contains(userId2)) {
                UserInfoDTO user2 = identityServiceClient.getUserInfo(userId2);
                String avatar2 = user2.getPhotoProfilFileId() != null
                        ? user2.getPhotoProfilFileId().toString()
                        : null;
                Participant p2 = createParticipant(conv, userId2, user2, avatar2, false);
                conv.getParticipants().add(p2);
                participantRepository.save(p2);
                log.info("✅ Participant 2 ajouté: {}", userId2);
            }

            Conversation updated = conversationRepository.save(conv);
            log.info("✅ Conversation réparée avec {} participants", updated.getParticipants().size());
            return convertToDTO(updated);
        }

        // ✅ Créer une nouvelle conversation
        String token = TokenInterceptor.getCurrentToken();
        UserInfoDTO user1 = identityServiceClient.getUserInfo(userId1);
        UserInfoDTO user2 = identityServiceClient.getUserInfo(userId2);

        // ✅ Stocker uniquement les fileIds
        String avatar1 = user1 != null && user1.getPhotoProfilFileId() != null
                ? user1.getPhotoProfilFileId().toString()
                : null;
        String avatar2 = user2 != null && user2.getPhotoProfilFileId() != null
                ? user2.getPhotoProfilFileId().toString()
                : null;

        log.info("👤 User1: {} - photoFileId: {}", user1 != null ? user1.getEmail() : "null", avatar1);
        log.info("👤 User2: {} - photoFileId: {}", user2 != null ? user2.getEmail() : "null", avatar2);

        Conversation conversation = new Conversation();
        conversation.setIsGroup(false);
        conversation.setCreatedBy(userId1);
        conversation.setIsActive(true);
        conversation.setCreatedAt(LocalDateTime.now());

        Conversation savedConversation = conversationRepository.save(conversation);
        log.info("✅ Conversation sauvegardée avec ID: {}", savedConversation.getId());

        Participant p1 = createParticipant(savedConversation, userId1, user1, avatar1, true);
        Participant p2 = createParticipant(savedConversation, userId2, user2, avatar2, false);

        List<Participant> savedParticipants = participantRepository.saveAll(List.of(p1, p2));
        log.info("✅ {} participants sauvegardés", savedParticipants.size());

        savedConversation.setParticipants(savedParticipants);
        Conversation finalConversation = conversationRepository.save(savedConversation);

        log.info("✅ Conversation directe créée: {} avec {} participants",
                finalConversation.getId(), finalConversation.getParticipants().size());

        return convertToDTO(finalConversation);
    }

    // ============================================================
    // CRÉER UN GROUPE
    // ============================================================
    @Transactional
    public ConversationDTO createGroup(String groupName, UUID createdBy, List<UUID> participantIds) {
        log.info("👥 Création d'un groupe: {} par {}", groupName, createdBy);

        if (participantIds == null || participantIds.isEmpty()) {
            throw new RuntimeException("Le groupe doit avoir au moins un participant");
        }

        if (!participantIds.contains(createdBy)) {
            participantIds.add(0, createdBy);
        }

        String token = TokenInterceptor.getCurrentToken();
        List<UserInfoDTO> usersInfo = identityServiceClient.getUsersInfo(participantIds);

        Conversation conversation = new Conversation();
        conversation.setIsGroup(true);
        conversation.setGroupName(groupName);
        conversation.setCreatedBy(createdBy);
        conversation.setIsActive(true);
        conversation.setCreatedAt(LocalDateTime.now());

        Conversation savedConversation = conversationRepository.save(conversation);
        log.info("✅ Conversation sauvegardée avec ID: {}", savedConversation.getId());

        List<Participant> participants = new ArrayList<>();
        for (UUID userId : participantIds) {
            UserInfoDTO userInfo = usersInfo.stream()
                    .filter(u -> u.getId().equals(userId))
                    .findFirst()
                    .orElse(null);

            // ✅ Stocker uniquement le fileId
            String avatar = userInfo != null && userInfo.getPhotoProfilFileId() != null
                    ? userInfo.getPhotoProfilFileId().toString()
                    : null;
            boolean isAdmin = userId.equals(createdBy);
            Participant p = createParticipant(savedConversation, userId, userInfo, avatar, isAdmin);
            participants.add(p);
            log.info("✅ Participant ajouté: {} (admin: {})", userId, isAdmin);
        }

        List<Participant> savedParticipants = participantRepository.saveAll(participants);
        log.info("✅ {} participants sauvegardés", savedParticipants.size());

        savedConversation.setParticipants(savedParticipants);
        Conversation finalConversation = conversationRepository.save(savedConversation);

        log.info("✅ Groupe créé: {} avec {} participants",
                finalConversation.getId(), finalConversation.getParticipants().size());

        return convertToDTO(finalConversation);
    }

    // ============================================================
    // AJOUTER UN PARTICIPANT
    // ============================================================
    @Transactional
    public ConversationDTO addParticipant(UUID conversationId, UUID userId, UUID adminId) {
        log.info("➕ Ajout de l'utilisateur {} à la conversation {} par {}", userId, conversationId, adminId);

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation non trouvée"));

        if (!conversation.getIsGroup()) {
            throw new RuntimeException("Impossible d'ajouter un participant à une conversation directe");
        }

        boolean isAdmin = conversation.getParticipants().stream()
                .anyMatch(p -> p.getUserId().equals(adminId) && p.getIsAdmin());

        if (!isAdmin) {
            throw new RuntimeException("Seul un administrateur peut ajouter des participants");
        }

        boolean alreadyParticipant = conversation.getParticipants().stream()
                .anyMatch(p -> p.getUserId().equals(userId) && p.getIsActive());

        if (alreadyParticipant) {
            throw new RuntimeException("L'utilisateur est déjà participant");
        }

        String token = TokenInterceptor.getCurrentToken();
        UserInfoDTO userInfo = identityServiceClient.getUserInfo(userId);
        String avatar = userInfo != null && userInfo.getPhotoProfilFileId() != null
                ? userInfo.getPhotoProfilFileId().toString()
                : null;

        Participant newParticipant = createParticipant(conversation, userId, userInfo, avatar, false);
        conversation.getParticipants().add(newParticipant);
        participantRepository.save(newParticipant);
        Conversation updated = conversationRepository.save(conversation);

        log.info("✅ Participant ajouté: {}", userId);
        return convertToDTO(updated);
    }

    // ============================================================
    // QUITTER UNE CONVERSATION
    // ============================================================
    @Transactional
    public void leaveConversation(UUID conversationId, UUID userId) {
        log.info("🚪 L'utilisateur {} quitte la conversation {}", userId, conversationId);

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation non trouvée"));

        conversation.getParticipants().stream()
                .filter(p -> p.getUserId().equals(userId))
                .findFirst()
                .ifPresent(p -> {
                    p.setIsActive(false);
                    participantRepository.save(p);
                    log.info("✅ Participant désactivé: {}", userId);
                });

        log.info("✅ Utilisateur {} a quitté la conversation", userId);
    }

    // ============================================================
    // RÉPARER UNE CONVERSATION
    // ============================================================
    @Transactional
    public ConversationDTO repairConversation(UUID conversationId, UUID userId) {
        log.info("🔧 Réparation de la conversation {} - Ajout de l'utilisateur {}", conversationId, userId);

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation non trouvée"));

        boolean alreadyParticipant = conversation.getParticipants().stream()
                .anyMatch(p -> p.getUserId().equals(userId) && p.getIsActive());

        if (alreadyParticipant) {
            log.info("✅ L'utilisateur {} est déjà participant", userId);
            return convertToDTO(conversation);
        }

        String token = TokenInterceptor.getCurrentToken();
        UserInfoDTO userInfo = identityServiceClient.getUserInfo(userId);
        String avatar = userInfo != null && userInfo.getPhotoProfilFileId() != null
                ? userInfo.getPhotoProfilFileId().toString()
                : null;

        Participant newParticipant = createParticipant(conversation, userId, userInfo, avatar, false);
        conversation.getParticipants().add(newParticipant);
        participantRepository.save(newParticipant);
        Conversation updated = conversationRepository.save(conversation);

        log.info("✅ Utilisateur {} ajouté à la conversation {}", userId, conversationId);
        return convertToDTO(updated);
    }

    // ============================================================
    // MÉTHODES PRIVÉES
    // ============================================================

    private Participant createParticipant(Conversation conversation, UUID userId, UserInfoDTO userInfo, String avatarFileId, boolean isAdmin) {
        Participant participant = new Participant();
        participant.setConversation(conversation);
        participant.setUserId(userId);
        participant.setUserName(getFullName(userInfo));
        participant.setUserEmail(userInfo != null ? userInfo.getEmail() : null);

        // ✅ Stocker le fileId comme String (le frontend l'utilisera pour appeler /fichiers/{id}/url)
        participant.setUserAvatar(avatarFileId);

        participant.setIsAdmin(isAdmin);
        participant.setIsActive(true);
        participant.setJoinedAt(LocalDateTime.now());
        participant.setUnreadCount(0);
        participant.setIsOnline(false);
        return participant;
    }

    private String getFullName(UserInfoDTO userInfo) {
        if (userInfo == null) {
            return "Utilisateur";
        }
        String prenom = userInfo.getPrenom() != null ? userInfo.getPrenom() : "";
        String nom = userInfo.getNom() != null ? userInfo.getNom() : "";
        String fullName = (prenom + " " + nom).trim();
        return fullName.isEmpty() ? "Utilisateur" : fullName;
    }

    private ConversationDTO convertToDTO(Conversation conversation) {
        List<ParticipantDTO> participantDTOs = conversation.getParticipants().stream()
                .filter(p -> p.getIsActive() != null && p.getIsActive())
                .map(p -> ParticipantDTO.builder()
                        .userId(p.getUserId())
                        .name(p.getUserName() != null ? p.getUserName() : "Utilisateur")
                        .email(p.getUserEmail())
                        .avatar(p.getUserAvatar()) // ✅ C'est le fileId, pas l'URL
                        .isAdmin(p.getIsAdmin())
                        .isActive(p.getIsActive())
                        .unreadCount(p.getUnreadCount())
                        .lastReadAt(p.getLastReadAt())
                        .isOnline(p.getIsOnline())
                        .lastOnlineAt(p.getLastOnlineAt())
                        .notificationsEnabled(p.getNotificationsEnabled())
                        .soundEnabled(p.getSoundEnabled())
                        .build())
                .collect(Collectors.toList());

        return ConversationDTO.builder()
                .id(conversation.getId())
                .isGroup(conversation.getIsGroup())
                .groupName(conversation.getGroupName())
                .groupAvatar(conversation.getGroupAvatar())
                .lastMessage(conversation.getLastMessage())
                .lastMessageAt(conversation.getLastMessageAt())
                .participants(participantDTOs)
                .build();
    }
}