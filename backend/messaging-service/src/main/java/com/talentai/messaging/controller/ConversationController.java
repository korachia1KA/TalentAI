package com.talentai.messaging.controller;

import com.talentai.messaging.dto.ConversationDTO;
import com.talentai.messaging.service.ConversationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/conversations")
@RequiredArgsConstructor
@Slf4j
public class ConversationController {

    private final ConversationService conversationService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ConversationDTO>> getConversations(@PathVariable UUID userId) {
        log.info("📋 GET /api/v1/conversations/user/{} - Récupération des conversations", userId);
        return ResponseEntity.ok(conversationService.getConversationsByUserId(userId));
    }

    @PostMapping("/direct")
    public ResponseEntity<ConversationDTO> createDirectConversation(
            @RequestParam UUID userId1,
            @RequestParam UUID userId2) {
        log.info("💬 POST /api/v1/conversations/direct - Création d'une conversation directe entre {} et {}", userId1, userId2);
        return ResponseEntity.ok(conversationService.createDirectConversation(userId1, userId2));
    }

    @PostMapping("/group")
    public ResponseEntity<ConversationDTO> createGroup(
            @RequestParam String groupName,
            @RequestParam UUID createdBy,
            @RequestBody List<UUID> participantIds) {
        log.info("👥 POST /api/v1/conversations/group - Création d'un groupe");
        return ResponseEntity.ok(conversationService.createGroup(groupName, createdBy, participantIds));
    }

    @PostMapping("/{conversationId}/participants")
    public ResponseEntity<ConversationDTO> addParticipant(
            @PathVariable UUID conversationId,
            @RequestParam UUID userId,
            @RequestParam(required = false) UUID adminId) {
        log.info("➕ POST /api/v1/conversations/{}/participants - Ajout d'un participant", conversationId);
        UUID admin = adminId != null ? adminId : userId;
        return ResponseEntity.ok(conversationService.addParticipant(conversationId, userId, admin));
    }

    @DeleteMapping("/{conversationId}/participants/{userId}")
    public ResponseEntity<Void> leaveConversation(
            @PathVariable UUID conversationId,
            @PathVariable UUID userId) {
        log.info("🚪 DELETE /api/v1/conversations/{}/participants/{} - Départ de la conversation", conversationId, userId);
        conversationService.leaveConversation(conversationId, userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{conversationId}/repair")
    public ResponseEntity<ConversationDTO> repairConversation(
            @PathVariable UUID conversationId,
            @RequestParam UUID userId) {
        log.info("🔧 Réparation de la conversation {} - Ajout de l'utilisateur {}", conversationId, userId);
        return ResponseEntity.ok(conversationService.addParticipant(conversationId, userId, userId));
    }
}