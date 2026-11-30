package com.talentai.messaging.controller;

import com.talentai.messaging.dto.MessageDTO;
import com.talentai.messaging.dto.MessageRequest;
import com.talentai.messaging.service.MessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/messages")
@RequiredArgsConstructor
@Slf4j
public class MessageController {

    private final MessageService messageService;

    @PostMapping
    public ResponseEntity<MessageDTO> sendMessage(@Valid @RequestBody MessageRequest request) {
        log.info("📤 POST /api/v1/messages - Envoi d'un message");
        return ResponseEntity.ok(messageService.sendMessage(request));
    }

    @GetMapping("/conversation/{conversationId}")
    public ResponseEntity<Page<MessageDTO>> getMessages(
            @PathVariable UUID conversationId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        log.info("📋 GET /api/v1/messages/conversation/{} - Récupération des messages", conversationId);
        return ResponseEntity.ok(messageService.getMessages(conversationId, page, size));
    }

    @GetMapping("/conversation/{conversationId}/before/{beforeId}")
    public ResponseEntity<Page<MessageDTO>> getMessagesBefore(
            @PathVariable UUID conversationId,
            @PathVariable UUID beforeId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        log.info("📋 GET /api/v1/messages/conversation/{}/before/{} - Récupération des messages avant", conversationId, beforeId);
        return ResponseEntity.ok(messageService.getMessagesBefore(conversationId, beforeId, page, size));
    }

    @PatchMapping("/{messageId}/read")
    public ResponseEntity<Void> markMessageAsRead(
            @PathVariable UUID messageId,
            @RequestParam UUID userId) {
        log.info("📖 PATCH /api/v1/messages/{}/read - Marquage du message comme lu", messageId);
        // TODO: Implémenter le marquage d'un message spécifique
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/conversation/{conversationId}/read")
    public ResponseEntity<Void> markAllAsRead(
            @PathVariable UUID conversationId,
            @RequestParam UUID userId) {
        log.info("📖 PATCH /api/v1/messages/conversation/{}/read - Marquage de tous les messages comme lus", conversationId);
        messageService.markMessagesAsRead(conversationId, userId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{messageId}")
    public ResponseEntity<Void> deleteMessage(
            @PathVariable UUID messageId,
            @RequestParam UUID userId) {
        log.info("🗑️ DELETE /api/v1/messages/{} - Suppression du message", messageId);
        messageService.deleteMessage(messageId, userId);
        return ResponseEntity.noContent().build();
    }
}