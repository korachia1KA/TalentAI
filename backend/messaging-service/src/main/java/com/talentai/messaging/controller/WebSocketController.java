package com.talentai.messaging.controller;

import com.talentai.messaging.dto.MessageRequest;
import com.talentai.messaging.dto.TypingEvent;
import com.talentai.messaging.service.MessageService;
import com.talentai.messaging.service.WebSocketService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.UUID;

@Controller
@RequiredArgsConstructor
@Slf4j
public class WebSocketController {

    private final MessageService messageService;
    private final WebSocketService webSocketService;

    @MessageMapping("/chat.sendMessage")
    public void sendMessage(@Payload MessageRequest request, Principal principal) {
        if (principal == null) {
            log.error("❌ Principal est null - utilisateur non authentifié");
            return;
        }

        log.info("📤 Message WebSocket reçu de {}", principal.getName());

        // Vérifier que l'expéditeur correspond
        String userId = principal.getName();
        if (!userId.equals(request.getSenderId().toString())) {
            log.warn("⚠️ Tentative d'usurpation d'identité: {} != {}", userId, request.getSenderId());
            return;
        }

        // Envoyer le message
        messageService.sendMessage(request);
    }

    @MessageMapping("/chat.typing")
    public void typing(@Payload TypingEvent event, Principal principal) {
        if (principal == null) {
            log.error("❌ Principal est null - utilisateur non authentifié");
            return;
        }

        log.debug("⌨️ Typing event de {} dans la conversation {}", principal.getName(), event.getConversationId());

        // Vérifier que l'utilisateur correspond
        String userId = principal.getName();
        if (!userId.equals(event.getUserId().toString())) {
            log.warn("⚠️ Usurpation d'identité pour typing: {} != {}", userId, event.getUserId());
            return;
        }

        // Diffuser l'événement à la conversation
        webSocketService.sendTypingEvent(event.getConversationId().toString(), event);
    }

    @MessageMapping("/chat.markRead/{conversationId}")
    public void markRead(@DestinationVariable String conversationId, Principal principal) {
        if (principal == null) {
            log.error("❌ Principal est null - utilisateur non authentifié");
            return;
        }

        log.info("📖 Marquage des messages comme lus par {} dans la conversation {}", principal.getName(), conversationId);

        try {
            messageService.markMessagesAsRead(UUID.fromString(conversationId), UUID.fromString(principal.getName()));
        } catch (Exception e) {
            log.error("❌ Erreur lors du marquage des messages comme lus: {}", e.getMessage());
        }
    }
}