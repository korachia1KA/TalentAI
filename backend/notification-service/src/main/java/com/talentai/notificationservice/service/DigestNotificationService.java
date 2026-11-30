package com.talentai.notificationservice.service;

import com.talentai.notificationservice.entity.*;
import com.talentai.notificationservice.repository.DigestNotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class DigestNotificationService {

    private final DigestNotificationRepository digestRepository;
    private final EmailSender emailSender;

    /**
     * Ajoute une notification au digest de l'utilisateur au lieu de l'envoyer immediatement.
     * Cree le digest s'il n'existe pas encore.
     */
    public void ajouterAuDigest(Notification notification, FrequenceDigest frequence) {
        DigestNotification digest = digestRepository
                .findByUtilisateurIdAndType(notification.getDestinataireId(), notification.getType())
                .orElseGet(() -> DigestNotification.builder()
                        .utilisateurId(notification.getDestinataireId())
                        .type(notification.getType())
                        .frequence(frequence)
                        .prochaineDateEnvoi(calculerProchaineDateEnvoi(frequence))
                        .build());

        digest.ajouterNotification(notification);
        digestRepository.save(digest);
        log.info("Notification {} ajoutee au digest {} de l'utilisateur {}",
                notification.getId(), digest.getFrequence(), notification.getDestinataireId());
    }

    /**
     * Tache planifiee (voir DigestSchedulerService) : envoie tous les digests
     * dont la date d'envoi est depassee, puis les reinitialise.
     */
    public void envoyerDigestsEnAttente() {
        List<DigestNotification> digestsAEnvoyer =
                digestRepository.findByProchaineDateEnvoiBefore(LocalDateTime.now());

        for (DigestNotification digest : digestsAEnvoyer) {
            if (digest.getNotificationsAgregees().isEmpty()) {
                digest.reinitialiser(calculerProchaineDateEnvoi(digest.getFrequence()));
                digestRepository.save(digest);
                continue;
            }

            String contenu = digest.genererContenuAgrege();
            // Dans une version reelle, on recupererait l'email via l'Identity Service.
            String emailDestinataire = "utilisateur-" + digest.getUtilisateurId() + "@exemple.com";

            boolean succes = emailSender.envoyer(emailDestinataire,
                    "Votre resume TalentAI", contenu,
                    "mailto:support@talentai.com?subject=Desabonnement");

            if (succes) {
                digest.reinitialiser(calculerProchaineDateEnvoi(digest.getFrequence()));
                digestRepository.save(digest);
            } else {
                log.warn("Echec de l'envoi du digest pour l'utilisateur {}", digest.getUtilisateurId());
            }
        }
    }

    private LocalDateTime calculerProchaineDateEnvoi(FrequenceDigest frequence) {
        return switch (frequence) {
            case QUOTIDIENNE -> LocalDateTime.now().plusDays(1);
            case HEBDOMADAIRE -> LocalDateTime.now().plusWeeks(1);
            case DESACTIVEE -> LocalDateTime.now().plusYears(100); // n'enverra jamais
        };
    }
}