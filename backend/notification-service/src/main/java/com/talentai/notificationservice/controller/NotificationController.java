package com.talentai.notificationservice.controller;

import com.talentai.notificationservice.dto.NotificationDTO;
import com.talentai.notificationservice.dto.NotificationRequestDTO;
import com.talentai.notificationservice.entity.TypeNotification;
import com.talentai.notificationservice.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@Slf4j
public class NotificationController {

    private final NotificationService notificationService;

    // ============================================================
    // ENDPOINTS POUR LES TYPES DE NOTIFICATION
    // ============================================================

    /**
     * Récupérer tous les types de notification disponibles
     * GET /api/v1/notifications/types
     */
    @GetMapping("/types")
    public ResponseEntity<List<String>> getTypes() {
        return ResponseEntity.ok(Arrays.stream(TypeNotification.values())
                .map(Enum::name)
                .collect(Collectors.toList()));
    }

    /**
     * Récupérer les types avec leurs labels
     * GET /api/v1/notifications/types/labels
     */
    @GetMapping("/types/labels")
    public ResponseEntity<Map<String, String>> getTypesWithLabels() {
        Map<String, String> labels = new LinkedHashMap<>();
        labels.put("CONFIRMATION_CANDIDATURE", "Confirmation de candidature");
        labels.put("CHANGEMENT_STATUT_CANDIDATURE", "Changement de statut");
        labels.put("RESULTAT_ANALYSE_IA_DISPONIBLE", "Analyse IA disponible");
        labels.put("CONFIRMATION_INSCRIPTION", "Confirmation d'inscription");
        labels.put("VERIFICATION_EMAIL", "Vérification email");
        labels.put("RESET_MOT_DE_PASSE", "Réinitialisation mot de passe");
        labels.put("CHANGEMENT_EMAIL", "Changement email");
        labels.put("NOUVELLE_CANDIDATURE_RECRUTEUR", "Nouvelle candidature reçue");
        labels.put("NOUVEAU_RECRUTEUR", "Nouveau recruteur inscrit");
        labels.put("MESSAGE_RECU", "Nouveau message reçu");
        labels.put("RAPPEL_ENTRETIEN", "Rappel d'entretien");
        return ResponseEntity.ok(labels);
    }

    // ============================================================
    // NOTIFICATIONS - HISTORIQUE
    // ============================================================

    /**
     * Récupérer l'historique complet des notifications (EMAIL + IN_APP)
     */
    @GetMapping("/historique/{destinataireId}")
    public ResponseEntity<List<NotificationDTO>> getHistorique(@PathVariable UUID destinataireId) {
        log.info("📋 Récupération de l'historique complet pour {}", destinataireId);
        return ResponseEntity.ok(notificationService.getHistorique(destinataireId));
    }

    /**
     * Récupérer uniquement les notifications IN_APP
     */
    @GetMapping("/historique/{destinataireId}/in-app")
    public ResponseEntity<List<NotificationDTO>> getHistoriqueInApp(@PathVariable UUID destinataireId) {
        log.info("📋 Récupération des notifications in-app pour {}", destinataireId);
        return ResponseEntity.ok(notificationService.getHistoriqueInApp(destinataireId));
    }

    // ============================================================
    // NOTIFICATIONS - CRUD
    // ============================================================

    /**
     * Envoyer une notification
     */
    @PostMapping
    public ResponseEntity<NotificationDTO> envoyer(@Valid @RequestBody NotificationRequestDTO request) {
        log.info("📨 Envoi d'une notification de type {} pour {}", request.getType(), request.getDestinataireEmail());
        NotificationDTO notification = notificationService.creerEtEnvoyer(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(notification);
    }

    /**
     * Récupérer une notification par son ID
     */
    @GetMapping("/{notificationId}")
    public ResponseEntity<NotificationDTO> getStatut(@PathVariable UUID notificationId) {
        log.info("🔍 Récupération de la notification {}", notificationId);
        return ResponseEntity.ok(notificationService.getStatut(notificationId));
    }

    /**
     * Renvoyer une notification
     */
    @PostMapping("/{notificationId}/renvoyer")
    public ResponseEntity<NotificationDTO> renvoyer(@PathVariable UUID notificationId) {
        log.info("🔄 Renvoi de la notification {}", notificationId);
        return ResponseEntity.ok(notificationService.renvoyer(notificationId));
    }

    // ============================================================
    // IN-APP - GESTION DES LECTURES
    // ============================================================

    /**
     * Marquer une notification comme lue
     */
    @PatchMapping("/{notificationId}/lue")
    public ResponseEntity<Void> marquerLue(@PathVariable UUID notificationId) {
        log.info("✅ Marquage de la notification {} comme lue", notificationId);
        notificationService.marquerCommeLue(notificationId);
        return ResponseEntity.ok().build();
    }

    /**
     * Marquer toutes les notifications comme lues
     */
    @PatchMapping("/{destinataireId}/lue/tout")
    public ResponseEntity<Void> marquerToutLues(@PathVariable UUID destinataireId) {
        log.info("✅ Marquage de toutes les notifications comme lues pour {}", destinataireId);
        notificationService.marquerToutCommeLues(destinataireId);
        return ResponseEntity.ok().build();
    }

    /**
     * Compter les notifications non lues
     */
    @GetMapping("/{destinataireId}/non-lues")
    public ResponseEntity<Map<String, Long>> getNonLues(@PathVariable UUID destinataireId) {
        log.info("🔢 Comptage des notifications non lues pour {}", destinataireId);
        long count = notificationService.getNombreNonLues(destinataireId);
        return ResponseEntity.ok(Map.of("count", count));
    }
}