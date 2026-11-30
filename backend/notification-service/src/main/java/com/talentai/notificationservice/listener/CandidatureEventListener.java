// src/main/java/com/talentai/notificationservice/listener/CandidatureEventListener.java
package com.talentai.notificationservice.listener;

import com.talentai.notificationservice.dto.NotificationRequestDTO;
import com.talentai.notificationservice.entity.TypeNotification;
import com.talentai.notificationservice.listener.event.AIAnalysisCompletedEvent;
import com.talentai.notificationservice.listener.event.NouvelleCandidatureEvent;
import com.talentai.notificationservice.listener.event.StatutCandidatureChangeEvent;
import com.talentai.notificationservice.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class CandidatureEventListener {

    private final NotificationService notificationService;

    // ============================================================
    // ANALYSE IA TERMINÉE
    // ============================================================
    @KafkaListener(
            topics = "ai.analysis.completed",
            groupId = "notification-service",
            containerFactory = "aiAnalysisCompletedKafkaListenerContainerFactory"
    )
    public void onAIAnalysisCompleted(@Payload AIAnalysisCompletedEvent event, Acknowledgment ack) {
        try {
            log.info("📨 Analyse IA terminée reçue pour la candidature: {}", event.getCandidatureId());

            String emailRecruteur = event.getRecruteurEmail();
            String prenomRecruteur = event.getRecruteurPrenom();

            if (emailRecruteur == null || emailRecruteur.isEmpty()) {
                log.error("❌ Email du recruteur manquant");
                ack.acknowledge();
                return;
            }

            // ✅ Utilisation de Map pour éviter les valeurs null
            Map<String, Object> contexte = new HashMap<>();
            contexte.put("prenomRecruteur", prenomRecruteur != null ? prenomRecruteur : "Recruteur");
            contexte.put("prenomCandidat", event.getCandidatPrenom() != null ? event.getCandidatPrenom() : "Candidat");
            contexte.put("nomCandidat", event.getCandidatNom() != null ? event.getCandidatNom() : "");
            contexte.put("poste", event.getOffreTitre() != null ? event.getOffreTitre() : "ce poste");
            contexte.put("score", event.getScore() != null ? String.valueOf(event.getScore()) : "N/A");
            contexte.put("niveau", event.getNiveau() != null ? event.getNiveau() : "Non évalué");
            contexte.put("lienCandidature", "http://localhost:5173/candidatures/" + event.getCandidatureId());
            contexte.put("candidatureId", event.getCandidatureId().toString());
            contexte.put("candidatId", event.getCandidatId().toString());
            contexte.put("offreTitre", event.getOffreTitre() != null ? event.getOffreTitre() : "");
            contexte.put("unsubscribe_link", "mailto:support@talentai.com?subject=Desabonnement");

            NotificationRequestDTO request = NotificationRequestDTO.builder()
                    .destinataireId(event.getRecruteurId())
                    .destinataireEmail(emailRecruteur)
                    .type(TypeNotification.RESULTAT_ANALYSE_IA_DISPONIBLE)
                    .contexte(contexte)
                    .build();

            notificationService.creerEtEnvoyer(request);
            log.info("✅ Email d'analyse IA envoyé au recruteur: {}", emailRecruteur);

            ack.acknowledge();

        } catch (Exception e) {
            log.error("❌ Erreur: {}", e.getMessage(), e);
            ack.acknowledge();
        }
    }

    // ============================================================
    // NOUVELLE CANDIDATURE
    // ============================================================
    @KafkaListener(topics = "candidature.creee", groupId = "notification-service",
            containerFactory = "nouvelleCandidatureKafkaListenerContainerFactory")
    public void onNouvelleCandidature(@Payload NouvelleCandidatureEvent event, Acknowledgment ack) {
        try {
            log.info("📨 Message reçu nouvelle candidature");

            String emailCandidat = event.getCandidatEmail();
            String prenomCandidat = event.getCandidatPrenom();

            // ✅ 1. EMAIL AU CANDIDAT (confirmation)
            if (emailCandidat != null && !emailCandidat.isEmpty()) {
                Map<String, Object> contexteCandidat = new HashMap<>();
                contexteCandidat.put("prenom", prenomCandidat != null ? prenomCandidat : "Candidat");
                contexteCandidat.put("poste", event.getOffreTitre() != null ? event.getOffreTitre() : "ce poste");
                contexteCandidat.put("entreprise", "TalentAI");
                contexteCandidat.put("reference", event.getCandidatureId().toString().substring(0, 8));
                contexteCandidat.put("dateCandidature", LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm")));
                contexteCandidat.put("candidatureId", event.getCandidatureId().toString());
                contexteCandidat.put("offreId", event.getOffreId().toString());
                contexteCandidat.put("unsubscribe_link", "mailto:support@talentai.com?subject=Desabonnement");

                NotificationRequestDTO requestCandidat = NotificationRequestDTO.builder()
                        .destinataireId(event.getCandidatId())
                        .destinataireEmail(emailCandidat)
                        .type(TypeNotification.CONFIRMATION_CANDIDATURE)
                        .contexte(contexteCandidat)
                        .build();

                notificationService.creerEtEnvoyer(requestCandidat);
                log.info("✅ Email de confirmation envoyé au candidat: {}", emailCandidat);
            }

            // ✅ 2. EMAIL AU RECRUTEUR (notification)
            String emailRecruteur = event.getRecruteurEmail();
            String prenomRecruteur = event.getRecruteurPrenom();

            if (emailRecruteur != null && !emailRecruteur.isEmpty()) {
                Map<String, Object> contexteRecruteur = new HashMap<>();
                contexteRecruteur.put("prenomRecruteur", prenomRecruteur != null ? prenomRecruteur : "Recruteur");
                contexteRecruteur.put("poste", event.getOffreTitre() != null ? event.getOffreTitre() : "ce poste");
                contexteRecruteur.put("prenomCandidat", prenomCandidat != null ? prenomCandidat : "Candidat");
                contexteRecruteur.put("nomCandidat", event.getCandidatNom() != null ? event.getCandidatNom() : "");
                contexteRecruteur.put("emailCandidat", emailCandidat != null ? emailCandidat : "non renseigné");
                contexteRecruteur.put("dateCandidature", LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm")));
                contexteRecruteur.put("lienEspaceRecruteur", "http://localhost:5173/recruiter/offres/" + event.getOffreId() + "/candidatures");
                contexteRecruteur.put("candidatureId", event.getCandidatureId().toString());
                contexteRecruteur.put("candidatId", event.getCandidatId().toString());
                contexteRecruteur.put("offreTitre", event.getOffreTitre() != null ? event.getOffreTitre() : "");
                contexteRecruteur.put("unsubscribe_link", "mailto:support@talentai.com?subject=Desabonnement");

                NotificationRequestDTO requestRecruteur = NotificationRequestDTO.builder()
                        .destinataireId(event.getRecruteurId())
                        .destinataireEmail(emailRecruteur)
                        .type(TypeNotification.NOUVELLE_CANDIDATURE_RECRUTEUR)
                        .contexte(contexteRecruteur)
                        .build();

                notificationService.creerEtEnvoyer(requestRecruteur);
                log.info("✅ Email de notification envoyé au recruteur: {}", emailRecruteur);
            }

            ack.acknowledge();

        } catch (Exception e) {
            log.error("❌ Erreur: {}", e.getMessage(), e);
            ack.acknowledge();
        }
    }

    // ============================================================
    // CHANGEMENT DE STATUT CANDIDATURE
    // ============================================================
    @KafkaListener(topics = "candidature.statut_change", groupId = "notification-service",
            containerFactory = "statutCandidatureKafkaListenerContainerFactory")
    public void onStatutCandidatureChange(@Payload StatutCandidatureChangeEvent event, Acknowledgment ack) {
        try {
            log.info("📨 Message reçu changement statut pour candidature: {}", event.getCandidatureId());

            String email = event.getCandidatEmail();
            String prenom = event.getCandidatPrenom();

            // ✅ Fallback si email manquant
            if (email == null || email.isEmpty()) {
                log.warn("⚠️ Email manquant dans l'événement, utilisation d'un email par défaut");
                if (event.getCandidatId() != null) {
                    email = "candidat-" + event.getCandidatId().toString().substring(0, 8) + "@exemple.com";
                    prenom = "Candidat";
                } else {
                    email = "candidat@exemple.com";
                    prenom = "Candidat";
                }
            }

            if (email == null || email.isEmpty()) {
                log.error("❌ Impossible de déterminer l'email du candidat");
                ack.acknowledge();
                return;
            }

            String message;
            String nouveauStatut = event.getNouveauStatut() != null ? event.getNouveauStatut() : "";

            switch (nouveauStatut.toUpperCase()) {
                case "ENTRETIEN":
                    message = "Félicitations ! Vous êtes convoqué à un entretien. Un recruteur vous contactera prochainement.";
                    break;
                case "ACCEPTE":
                    message = "🎉 Félicitations ! Votre candidature a été acceptée. Vous recevrez prochainement les détails.";
                    break;
                case "REFUSE":
                    message = "Nous vous remercions pour votre candidature. Après examen, nous ne donnons pas suite.";
                    break;
                default:
                    message = "Le statut de votre candidature a changé. Consultez votre espace pour plus de détails.";
            }

            Map<String, Object> contexte = new HashMap<>();
            contexte.put("prenom", prenom != null ? prenom : "Candidat");
            contexte.put("poste", "votre candidature");
            contexte.put("ancienStatut", event.getAncienStatut() != null ? event.getAncienStatut() : "En attente");
            contexte.put("nouveauStatut", nouveauStatut);
            contexte.put("message", message);
            contexte.put("candidatureId", event.getCandidatureId().toString());
            contexte.put("recruteurId", event.getRecruteurId() != null ? event.getRecruteurId().toString() : "");
            contexte.put("unsubscribe_link", "mailto:support@talentai.com?subject=Desabonnement");

            NotificationRequestDTO request = NotificationRequestDTO.builder()
                    .destinataireId(event.getCandidatId() != null ? event.getCandidatId() : UUID.randomUUID())
                    .destinataireEmail(email)
                    .type(TypeNotification.CHANGEMENT_STATUT_CANDIDATURE)
                    .contexte(contexte)
                    .build();

            notificationService.creerEtEnvoyer(request);
            log.info("✅ Email de changement de statut envoyé à: {}", email);
            ack.acknowledge();

        } catch (Exception e) {
            log.error("❌ Erreur: {}", e.getMessage(), e);
            ack.acknowledge();
        }
    }
}