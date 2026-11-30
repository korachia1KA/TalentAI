// src/main/java/com/talentai/notificationservice/service/impl/NotificationServiceImpl.java
package com.talentai.notificationservice.service.impl;

import com.talentai.notificationservice.dto.NotificationDTO;
import com.talentai.notificationservice.dto.NotificationRequestDTO;
import com.talentai.notificationservice.entity.CanalNotification;
import com.talentai.notificationservice.entity.FrequenceDigest;
import com.talentai.notificationservice.entity.Notification;
import com.talentai.notificationservice.entity.TypeNotification;
import com.talentai.notificationservice.exception.NotificationNotFoundException;
import com.talentai.notificationservice.mapper.NotificationMapper;
import com.talentai.notificationservice.repository.NotificationRepository;
import com.talentai.notificationservice.service.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationMapper mapper;
    private final TemplateEmailService templateEmailService;
    private final EmailSender emailSender;
    private final PreferenceNotificationService preferenceNotificationService;
    private final PlageSilenceService plageSilenceService;
    private final DigestNotificationService digestNotificationService;

    private static final String LIEN_DESABONNEMENT_PAR_DEFAUT =
            "mailto:support@talentai.com?subject=Desabonnement";

    // ✅ Liste des types qui ne doivent PAS avoir de version IN_APP
    private static final Set<TypeNotification> EMAIL_ONLY_TYPES = Set.of(
            TypeNotification.VERIFICATION_EMAIL,
            TypeNotification.RESET_MOT_DE_PASSE,
            TypeNotification.CHANGEMENT_EMAIL
    );

    // ============================================================
    // 1. CRÉER ET ENVOYER UNE NOTIFICATION
    // ============================================================
    @Override
    public NotificationDTO creerEtEnvoyer(NotificationRequestDTO request) {
        log.info("📨 Création d'une notification de type {} pour {}", 
                request.getType(), request.getDestinataireEmail());

        UUID destinataireId = request.getDestinataireId();
        if (destinataireId == null) {
            destinataireId = UUID.randomUUID();
            log.warn("⚠️ destinataireId null, génération d'un UUID temporaire: {}", destinataireId);
        }

        // ============================================================
        // 1. CRÉER LA NOTIFICATION EMAIL
        // ============================================================
        Notification notificationEmail = creerNotificationEmail(request, destinataireId);
        Notification savedEmail = notificationRepository.save(notificationEmail);

        // ============================================================
        // 2. CRÉER LA NOTIFICATION IN_APP (si applicable)
        // ============================================================
        Notification notificationInApp = null;
        if (!EMAIL_ONLY_TYPES.contains(request.getType())) {
            notificationInApp = creerNotificationInApp(request, destinataireId);
            if (notificationInApp != null) {
                notificationRepository.save(notificationInApp);
            }
        }

        // ============================================================
        // 3. ENVOYER LES NOTIFICATIONS
        // ============================================================
        
        boolean emailAutorise = preferenceNotificationService.estCanalAutorise(
                destinataireId, request.getType(), CanalNotification.EMAIL);

        boolean inAppAutorise = preferenceNotificationService.estCanalAutorise(
                destinataireId, request.getType(), CanalNotification.IN_APP);

        boolean enPlageSilence = plageSilenceService.estActuellementEnPlageSilence(destinataireId);

        // ============================================================
        // 4. ENVOI EMAIL
        // ============================================================
        if (emailAutorise) {
            if (enPlageSilence) {
                log.info("🔇 Utilisateur {} en plage de silence, email mis en digest", destinataireId);
                digestNotificationService.ajouterAuDigest(savedEmail, FrequenceDigest.QUOTIDIENNE);
            } else {
                boolean succes = envoyerEmail(savedEmail);
                if (succes) {
                    savedEmail.marquerEnvoyee();
                    log.info("✅ Email envoyé à {}", savedEmail.getDestinataireEmail());
                } else {
                    savedEmail.marquerEchouee("Echec lors de l'appel au serveur SMTP");
                    log.error("❌ Échec envoi email à {}", savedEmail.getDestinataireEmail());
                }
                notificationRepository.save(savedEmail);
            }
        } else {
            log.info("🚫 Email désactivé par l'utilisateur pour le type {}", request.getType());
            savedEmail.marquerEchouee("Canal email désactivé par l'utilisateur");
            notificationRepository.save(savedEmail);
        }

        // ============================================================
        // 5. ENVOI IN_APP
        // ============================================================
        if (notificationInApp != null && inAppAutorise) {
            if (enPlageSilence) {
                log.info("🔇 Utilisateur {} en plage de silence, notification in-app mise en digest", 
                        destinataireId);
                digestNotificationService.ajouterAuDigest(notificationInApp, FrequenceDigest.QUOTIDIENNE);
            } else {
                notificationInApp.marquerEnvoyee();
                notificationRepository.save(notificationInApp);
                log.info("✅ Notification in-app créée pour l'utilisateur {}", destinataireId);
                envoyerNotificationWebSocket(notificationInApp);
            }
        } else if (notificationInApp != null && !inAppAutorise) {
            log.info("🚫 In-app désactivé par l'utilisateur pour le type {}", request.getType());
            notificationInApp.marquerEchouee("Canal in-app désactivé par l'utilisateur");
            notificationRepository.save(notificationInApp);
        }

        return mapper.toDTO(savedEmail);
    }

    // ============================================================
    // 2. CRÉATION DES NOTIFICATIONS
    // ============================================================

    private Notification creerNotificationEmail(NotificationRequestDTO request, UUID destinataireId) {
        Map<String, Object> contexte = new HashMap<>(request.getContexte() != null ? 
                request.getContexte() : new HashMap<>());
        contexte.putIfAbsent("unsubscribe_link", LIEN_DESABONNEMENT_PAR_DEFAUT);

        String sujet = templateEmailService.rendreSujet(request.getType(), contexte);
        String contenu = templateEmailService.rendreCorps(request.getType(), contexte);

        return Notification.builder()
                .destinataireId(destinataireId)
                .destinataireEmail(request.getDestinataireEmail())
                .type(request.getType())
                .canal(CanalNotification.EMAIL)
                .sujet(sujet)
                .contenuRendu(contenu)
                .lue(false)
                .build();
    }

    private Notification creerNotificationInApp(NotificationRequestDTO request, UUID destinataireId) {
        Map<String, Object> contexte = request.getContexte() != null ? 
                request.getContexte() : new HashMap<>();

        String sujetInApp = genererSujetInApp(request.getType(), contexte);
        String contenuInApp = genererContenuInApp(request.getType(), contexte);

        return Notification.builder()
                .destinataireId(destinataireId)
                .destinataireEmail(request.getDestinataireEmail())
                .type(request.getType())
                .canal(CanalNotification.IN_APP)
                .sujet(sujetInApp)
                .contenuRendu(contenuInApp)
                .lue(false)
                .build();
    }

    // ============================================================
    // 3. GÉNÉRATION DE CONTENU IN-APP ENRICHIE
    // ============================================================

    private String genererSujetInApp(TypeNotification type, Map<String, Object> contexte) {
        return switch (type) {
            case CONFIRMATION_CANDIDATURE -> "✅ Candidature envoyée";
            case CHANGEMENT_STATUT_CANDIDATURE -> "📊 Statut mis à jour";
            case RESULTAT_ANALYSE_IA_DISPONIBLE -> "🧠 Analyse IA terminée";
            case CONFIRMATION_INSCRIPTION -> "🎉 Bienvenue sur TalentAI";
            case CHANGEMENT_EMAIL -> "📧 Email modifié";
            case NOUVELLE_CANDIDATURE_RECRUTEUR -> "📩 Nouvelle candidature reçue";
            case NOUVEAU_RECRUTEUR -> "👤 Nouveau recruteur inscrit";

            default -> "📢 Notification TalentAI";
        };
    }

    // ✅ CONTENU IN-APP AVEC DONNÉES ENRICHIES
    private String genererContenuInApp(TypeNotification type, Map<String, Object> contexte) {
        return switch (type) {
            // ============================================================
            // CONFIRMATION_CANDIDATURE → candidatureId + offreId
            // ============================================================
            case CONFIRMATION_CANDIDATURE -> {
                String candidatureId = contexte.getOrDefault("candidatureId", "").toString();
                String offreId = contexte.getOrDefault("offreId", "").toString();
                String poste = contexte.getOrDefault("poste", "ce poste").toString();
                
                yield String.format("{\"type\":\"CONFIRMATION_CANDIDATURE\",\"candidatureId\":\"%s\",\"offreId\":\"%s\",\"message\":\"Votre candidature pour le poste de %s a bien été envoyée.\"}",
                    candidatureId, offreId, poste);
            }

            // ============================================================
            // CHANGEMENT_STATUT_CANDIDATURE → candidatureId + recruteurId
            // ============================================================
            case CHANGEMENT_STATUT_CANDIDATURE -> {
                String candidatureId = contexte.getOrDefault("candidatureId", "").toString();
                String recruteurId = contexte.getOrDefault("recruteurId", "").toString();
                String ancienStatut = contexte.getOrDefault("ancienStatut", "").toString();
                String nouveauStatut = contexte.getOrDefault("nouveauStatut", "").toString();
                
                yield String.format("{\"type\":\"CHANGEMENT_STATUT_CANDIDATURE\",\"candidatureId\":\"%s\",\"recruteurId\":\"%s\",\"ancienStatut\":\"%s\",\"nouveauStatut\":\"%s\"}",
                    candidatureId, recruteurId, ancienStatut, nouveauStatut);
            }

            // ============================================================
            // RESULTAT_ANALYSE_IA_DISPONIBLE → candidatureId + candidatId
            // ============================================================
            case RESULTAT_ANALYSE_IA_DISPONIBLE -> {
                String candidatureId = contexte.getOrDefault("candidatureId", "").toString();
                String candidatId = contexte.getOrDefault("candidatId", "").toString();
                String score = contexte.getOrDefault("score", "N/A").toString();
                String niveau = contexte.getOrDefault("niveau", "Non évalué").toString();
                String offreTitre = contexte.getOrDefault("offreTitre", "").toString();
                
                yield String.format("{\"type\":\"RESULTAT_ANALYSE_IA_DISPONIBLE\",\"candidatureId\":\"%s\",\"candidatId\":\"%s\",\"offreTitre\":\"%s\",\"score\":%s,\"niveau\":\"%s\"}",
                    candidatureId, candidatId, offreTitre, score, niveau);
            }

            // ============================================================
            // CONFIRMATION_INSCRIPTION → adminId + recruteurId
            // ============================================================
            case CONFIRMATION_INSCRIPTION -> {
                String adminId = contexte.getOrDefault("adminId", "").toString();
                String recruteurId = contexte.getOrDefault("recruteurId", "").toString();
                String nomRecruteur = contexte.getOrDefault("nomRecruteur", "").toString();
                
                yield String.format("{\"type\":\"CONFIRMATION_INSCRIPTION\",\"adminId\":\"%s\",\"recruteurId\":\"%s\",\"nomRecruteur\":\"%s\"}",
                    adminId, recruteurId, nomRecruteur);
            }

            // ============================================================
            // CHANGEMENT_EMAIL → email utilisateur
            // ============================================================
            case CHANGEMENT_EMAIL -> {
                String email = contexte.getOrDefault("email", "").toString();
                String ancienEmail = contexte.getOrDefault("ancienEmail", "").toString();
                String nouvelEmail = contexte.getOrDefault("nouvelEmail", "").toString();
                
                yield String.format("{\"type\":\"CHANGEMENT_EMAIL\",\"email\":\"%s\",\"ancienEmail\":\"%s\",\"nouvelEmail\":\"%s\"}",
                    email, ancienEmail, nouvelEmail);
            }

            // ============================================================
            // NOUVELLE_CANDIDATURE_RECRUTEUR → candidatureId + candidatId
            // ============================================================
            case NOUVELLE_CANDIDATURE_RECRUTEUR -> {
                String candidatureId = contexte.getOrDefault("candidatureId", "").toString();
                String candidatId = contexte.getOrDefault("candidatId", "").toString();
                String prenomCandidat = contexte.getOrDefault("prenomCandidat", "").toString();
                String nomCandidat = contexte.getOrDefault("nomCandidat", "").toString();
                String offreTitre = contexte.getOrDefault("offreTitre", "").toString();
                
                yield String.format("{\"type\":\"NOUVELLE_CANDIDATURE_RECRUTEUR\",\"candidatureId\":\"%s\",\"candidatId\":\"%s\",\"prenomCandidat\":\"%s\",\"nomCandidat\":\"%s\",\"offreTitre\":\"%s\"}",
                    candidatureId, candidatId, prenomCandidat, nomCandidat, offreTitre);
            }

            // ============================================================
            // NOUVEAU_RECRUTEUR → recruteurId
            // ============================================================
            case NOUVEAU_RECRUTEUR -> {
                String recruteurId = contexte.getOrDefault("recruteurId", "").toString();
                String nomRecruteur = contexte.getOrDefault("nomRecruteur", "").toString();
                String emailRecruteur = contexte.getOrDefault("emailRecruteur", "").toString();
                String entreprise = contexte.getOrDefault("entreprise", "").toString();
                
                yield String.format("{\"type\":\"NOUVEAU_RECRUTEUR\",\"recruteurId\":\"%s\",\"nomRecruteur\":\"%s\",\"emailRecruteur\":\"%s\",\"entreprise\":\"%s\"}",
                    recruteurId, nomRecruteur, emailRecruteur, entreprise);
            }

            // ============================================================
            // DEFAULT
            // ============================================================
            default -> {
                String message = contexte.getOrDefault("message", "Vous avez reçu une notification de TalentAI").toString();
                yield String.format("{\"type\":\"%s\",\"message\":\"%s\"}", type.name(), message);
            }
        };
    }

    // ============================================================
    // 4. ENVOI EFFECTIF
    // ============================================================

    private boolean envoyerEmail(Notification notification) {
        return emailSender.envoyer(
                notification.getDestinataireEmail(),
                notification.getSujet(),
                notification.getContenuRendu(),
                LIEN_DESABONNEMENT_PAR_DEFAUT
        );
    }

    private void envoyerNotificationWebSocket(Notification notification) {
        log.debug("🔔 Notification WebSocket pour l'utilisateur {}: {}", 
                notification.getDestinataireId(), notification.getSujet());
    }

    // ============================================================
    // 5. HISTORIQUE (MÉTHODES DE L'INTERFACE)
    // ============================================================

    @Override
    @Transactional(readOnly = true)
    public List<NotificationDTO> getHistorique(UUID destinataireId) {
        log.info("📋 Récupération de l'historique complet pour {}", destinataireId);
        return mapper.toDTOList(
                notificationRepository.findByDestinataireIdOrderByDateCreationDesc(destinataireId)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationDTO> getHistoriqueInApp(UUID destinataireId) {
        log.info("📋 Récupération de l'historique IN_APP pour {}", destinataireId);
        return mapper.toDTOList(
                notificationRepository.findByDestinataireIdAndCanalOrderByDateCreationDesc(
                        destinataireId, CanalNotification.IN_APP
                )
        );
    }

    @Override
    @Transactional(readOnly = true)
    public NotificationDTO getStatut(UUID notificationId) {
        Notification notification = trouverOuLever(notificationId);
        return mapper.toDTO(notification);
    }

    @Override
    public NotificationDTO renvoyer(UUID notificationId) {
        Notification notification = trouverOuLever(notificationId);

        if (!notification.peutEtreRenvoyee()) {
            throw new IllegalStateException(
                    "Cette notification ne peut pas etre renvoyee (deja envoyee ou nombre max de tentatives atteint)");
        }

        boolean succes = emailSender.envoyer(
                notification.getDestinataireEmail(),
                notification.getSujet(),
                notification.getContenuRendu(),
                LIEN_DESABONNEMENT_PAR_DEFAUT);

        if (succes) {
            notification.marquerEnvoyee();
        } else {
            notification.marquerEchouee("Nouvel echec lors de la tentative de renvoi");
        }

        return mapper.toDTO(notificationRepository.save(notification));
    }

    // ============================================================
    // 6. GESTION DES LECTURES (IN_APP)
    // ============================================================

    @Override
    public void marquerCommeLue(UUID notificationId) {
        Notification notification = trouverOuLever(notificationId);
        notification.setLue(true);
        notificationRepository.save(notification);
        log.info("✅ Notification {} marquée comme lue", notificationId);
    }

    @Override
    public void marquerToutCommeLues(UUID destinataireId) {
        List<Notification> notifications = notificationRepository
                .findByDestinataireIdAndLueFalseAndCanal(destinataireId, CanalNotification.IN_APP);
        notifications.forEach(n -> n.setLue(true));
        notificationRepository.saveAll(notifications);
        log.info("✅ Toutes les notifications marquées comme lues pour {}", destinataireId);
    }

    @Override
    @Transactional(readOnly = true)
    public long getNombreNonLues(UUID destinataireId) {
        return notificationRepository.countByDestinataireIdAndLueFalseAndCanal(
                destinataireId, CanalNotification.IN_APP);
    }

    private Notification trouverOuLever(UUID id) {
        return notificationRepository.findById(id)
                .orElseThrow(() -> new NotificationNotFoundException(id));
    }
}