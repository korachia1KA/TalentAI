// src/main/java/com/talentai/notificationservice/listener/NouveauRecruteurListener.java
package com.talentai.notificationservice.listener;

import com.talentai.notificationservice.dto.NotificationRequestDTO;
import com.talentai.notificationservice.entity.TypeNotification;
import com.talentai.notificationservice.listener.event.NouveauRecruteurEvent;
import com.talentai.notificationservice.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class NouveauRecruteurListener {

    private final NotificationService notificationService;
    private final RestTemplate restTemplate;

    @Value("${services.identity-service.url:http://localhost:8081}")
    private String identityServiceUrl;

    @KafkaListener(
            topics = "nouveau.recruteur",
            groupId = "notification-service",
            containerFactory = "nouveauRecruteurKafkaListenerContainerFactory"
    )
    public void onNouveauRecruteur(@Payload NouveauRecruteurEvent event, Acknowledgment ack) {
        try {
            log.info("📨 Nouveau recruteur reçu: {}", event.getEmailRecruteur());

            List<Map<String, Object>> admins = getAdministrateurs();

            if (admins.isEmpty()) {
                log.warn("⚠️ Aucun administrateur trouvé pour la notification");
                ack.acknowledge();
                return;
            }

            log.info("👥 {} administrateur(s) trouvé(s)", admins.size());

            for (Map<String, Object> admin : admins) {
                envoyerEmail(admin, event);
            }

            ack.acknowledge();

        } catch (Exception e) {
            log.error("❌ Erreur: {}", e.getMessage(), e);
            ack.acknowledge();
        }
    }

    private void envoyerEmail(Map<String, Object> admin, NouveauRecruteurEvent event) {
        String adminEmail = (String) admin.get("email");
        if (adminEmail == null || adminEmail.isEmpty()) {
            return;
        }

        String adminPrenom = (String) admin.get("prenom");
        String adminNom = (String) admin.get("nom");
        String adminIdStr = (String) admin.get("id");

        UUID adminId = null;
        try {
            adminId = UUID.fromString(adminIdStr);
        } catch (Exception e) {
            log.warn("⚠️ ID admin invalide: {}, utilisation d'un UUID random", adminIdStr);
            adminId = UUID.randomUUID();
        }

        NotificationRequestDTO request = NotificationRequestDTO.builder()
                .destinataireId(adminId)
                .destinataireEmail(adminEmail)
                .type(TypeNotification.NOUVEAU_RECRUTEUR)
                .contexte(Map.of(
                        "prenomAdmin", adminPrenom != null ? adminPrenom : "Administrateur",
                        "nomAdmin", adminNom != null ? adminNom : "",
                        "nomRecruteur", event.getNomRecruteur(),
                        "emailRecruteur", event.getEmailRecruteur(),
                        "entreprise", event.getEntreprise(),
                        "dateInscription", event.getDateInscription() != null ?
                                event.getDateInscription().format(DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm")) : "",
                        "lienAdmin", "http://localhost:5173/admin/users",
                        // ✅ DONNÉES IN-APP
                        "recruteurId", event.getRecruteurId().toString(),
                        "unsubscribe_link", "mailto:support@talentai.com?subject=Desabonnement"
                ))
                .build();

        notificationService.creerEtEnvoyer(request);
        log.info("✅ Email de notification envoyé à l'administrateur: {} ({})", adminEmail, adminId);
    }

    private List<Map<String, Object>> getAdministrateurs() {
        try {
            String url = identityServiceUrl + "/api/v1/admin/users/internal/admins";

            ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<List<Map<String, Object>>>() {}
            );

            return response.getBody() != null ? response.getBody() : List.of();

        } catch (Exception e) {
            log.error("❌ Erreur lors de la récupération des administrateurs: {}", e.getMessage());
            return List.of();
        }
    }
}