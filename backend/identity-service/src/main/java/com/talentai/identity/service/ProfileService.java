// ProfileService.java - VERSION COMPLÈTE CORRIGÉE
package com.talentai.identity.service;

import com.talentai.identity.client.FileServiceClient;
import com.talentai.identity.dto.*;
import com.talentai.identity.entity.*;
import com.talentai.identity.entity.enums.NiveauEtude;
import com.talentai.identity.entity.enums.NiveauExperience;
import com.talentai.identity.event.EmailChangeRequestedEvent;
import com.talentai.identity.event.EventPublisher;
import com.talentai.identity.exception.InvalidCredentialsException;
import com.talentai.identity.exception.ResourceNotFoundException;
import com.talentai.identity.repository.EmailVerificationTokenRepository;
import com.talentai.identity.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProfileService {

    private final UtilisateurRepository utilisateurRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final FileServiceClient fileServiceClient;
    private final PasswordEncoder passwordEncoder;
    private final EventPublisher eventPublisher;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    // ============================================================
    // PROFIL - LECTURE
    // ============================================================
    @Transactional(readOnly = true)
    public UserDTO getMyProfile(UUID userId) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));
        return convertToDTO(user);
    }

    // ============================================================
    // PROFIL - MISE À JOUR
    // ============================================================
    @Transactional
    public UserDTO updateProfile(UUID userId, UpdateProfileRequest request) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));

        log.info("✏️ Mise à jour des infos pour: {}", user.getEmail());

        if (request.getBio() != null) user.setBio(request.getBio());
        if (request.getNom() != null) user.setNom(request.getNom());
        if (request.getPrenom() != null) user.setPrenom(request.getPrenom());


        if (request.getWebsite() != null) user.setWebsite(request.getWebsite());
        if (request.getLocalisation() != null) user.setLocalisation(request.getLocalisation());
        if (request.getDisponibilite() != null) user.setDisponibilite(request.getDisponibilite());

        updateRoleSpecificFields(user, request);

        Utilisateur updatedUser = utilisateurRepository.save(user);
        log.info("✅ Profil mis à jour pour: {}", user.getEmail());
        return convertToDTO(updatedUser);
    }

    // ============================================================
    // PHOTOS
    // ============================================================
    @Transactional
    public UserDTO updateProfilePhoto(UUID userId, MultipartFile photo) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));

        log.info("🖼️ Upload photo de profil pour: {}", user.getEmail());
        uploadAndSetProfilePhoto(user, photo);
        return convertToDTO(utilisateurRepository.save(user));
    }

    @Transactional
    public UserDTO updateCoverPhoto(UUID userId, MultipartFile photo) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));

        log.info("🖼️ Upload photo de couverture pour: {}", user.getEmail());
        uploadAndSetCoverPhoto(user, photo);
        return convertToDTO(utilisateurRepository.save(user));
    }

    @Transactional
    public void deleteProfilePhoto(UUID userId) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));
        
        if (user.getPhotoProfilFileId() != null) {
            try {
                fileServiceClient.deleteFile(user.getPhotoProfilFileId());
            } catch (Exception e) {
                log.warn("⚠️ Impossible de supprimer l'ancienne photo: {}", e.getMessage());
            }
        }
        
        user.setPhotoProfilUrl(null);
        user.setPhotoProfilFileId(null);
        utilisateurRepository.save(user);
        log.info("🗑️ Photo de profil supprimée pour: {}", user.getEmail());
    }

    @Transactional
    public void deleteCoverPhoto(UUID userId) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));
        
        if (user.getPhotoCouvertureFileId() != null) {
            try {
                fileServiceClient.deleteFile(user.getPhotoCouvertureFileId());
            } catch (Exception e) {
                log.warn("⚠️ Impossible de supprimer l'ancienne photo de couverture: {}", e.getMessage());
            }
        }
        
        user.setPhotoCouvertureUrl(null);
        user.setPhotoCouvertureFileId(null);
        utilisateurRepository.save(user);
        log.info("🗑️ Photo de couverture supprimée pour: {}", user.getEmail());
    }

    // ============================================================
    // CHANGEMENT DE MOT DE PASSE
    // ============================================================
    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest request) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));

        log.info("🔐 Changement de mot de passe pour: {}", user.getEmail());

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Mot de passe actuel incorrect");
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new IllegalArgumentException("Les mots de passe ne correspondent pas");
        }

        if (passwordEncoder.matches(request.getNewPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Le nouveau mot de passe doit être différent de l'ancien");
        }

        if (request.getNewPassword().length() < 8) {
            throw new IllegalArgumentException("Le mot de passe doit contenir au moins 8 caractères");
        }

        user.setMotDePasseHash(passwordEncoder.encode(request.getNewPassword()));
        utilisateurRepository.save(user);

        log.info("✅ Mot de passe changé avec succès pour: {}", user.getEmail());
    }

    // ============================================================
    // CHANGEMENT D'EMAIL - CORRIGÉ AVEC nouvelEmail
    // ============================================================
    @Transactional
    public void changeEmail(UUID userId, ChangeEmailRequest request) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));

        log.info("📧 Demande de changement d'email pour: {} -> {}", user.getEmail(), request.getNewEmail());

        // 1. Vérifier le mot de passe
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Mot de passe incorrect");
        }

        // 2. Vérifier que le nouvel email n'est pas déjà utilisé
        if (utilisateurRepository.existsByEmail(request.getNewEmail())) {
            throw new IllegalArgumentException("Cet email est déjà utilisé");
        }

        // 3. Vérifier que le nouvel email est différent de l'ancien
        if (user.getEmail().equalsIgnoreCase(request.getNewEmail())) {
            throw new IllegalArgumentException("Le nouvel email doit être différent de l'ancien");
        }

        // 4. Supprimer l'ancien token s'il existe
        emailVerificationTokenRepository.deleteByUtilisateurId(user.getId());
        log.info("🗑️ Ancien token de vérification supprimé pour: {}", user.getId());

        // 5. Générer un nouveau token
        String token = UUID.randomUUID().toString();
        // ✅ AJOUT du paramètre type=changement_email dans l'URL
        String tokenUrl = frontendUrl + "/verifier-email?token=" + token + "&type=changement_email";

        // ✅ Créer le token avec le nouvel email
        EmailVerificationToken verificationToken = new EmailVerificationToken();
        verificationToken.setToken(token);
        verificationToken.setUtilisateur(user);
        verificationToken.setDateExpiration(LocalDateTime.now().plusHours(24));
        verificationToken.setUtilise(false);
        verificationToken.setNouvelEmail(request.getNewEmail()); // ✅ STOCKER LE NOUVEL EMAIL
        
        emailVerificationTokenRepository.save(verificationToken);
        log.info("🔑 Nouveau token généré pour: {}", user.getId());

        // 6. Publier l'événement Kafka
        EmailChangeRequestedEvent event = EmailChangeRequestedEvent.builder()
                .utilisateurId(user.getId())
                .email(user.getEmail())
                .prenom(user.getPrenom())
                .newEmail(request.getNewEmail())
                .token(token)
                .tokenUrl(tokenUrl)
                .build();

        eventPublisher.publierEmailChangeRequested(event);

        log.info("📧 Email de vérification envoyé à: {}", request.getNewEmail());
    }

    // ============================================================
    // VÉRIFICATION D'EMAIL - CORRIGÉE
    // ============================================================
    @Transactional
    public void verifyEmailChange(String token) {
        log.info("🔍 Vérification du token de changement d'email: {}", token);

        EmailVerificationToken verificationToken = emailVerificationTokenRepository
                .findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Token invalide"));

        // 1. Vérifier que le token n'a pas été utilisé
        if (Boolean.TRUE.equals(verificationToken.getUtilise())) {
            throw new IllegalArgumentException("Ce token a déjà été utilisé");
        }

        // 2. Vérifier que le token n'a pas expiré
        if (verificationToken.getDateExpiration().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Token expiré");
        }

        // 3. Récupérer l'utilisateur
        Utilisateur user = verificationToken.getUtilisateur();
        if (user == null) {
            throw new IllegalArgumentException("Utilisateur non trouvé");
        }

        // 4. ✅ Récupérer le nouvel email du token
        String nouvelEmail = verificationToken.getNouvelEmail();
        if (nouvelEmail == null || nouvelEmail.isBlank()) {
            throw new IllegalArgumentException("Aucun nouvel email associé à ce token");
        }

        // 5. ✅ CHANGER L'EMAIL DE L'UTILISATEUR
        String ancienEmail = user.getEmail();
        user.setEmail(nouvelEmail);
        utilisateurRepository.save(user);
        
        log.info("✅ Email changé avec succès: {} -> {}", ancienEmail, nouvelEmail);

        // 6. Marquer le token comme utilisé
        verificationToken.setUtilise(true);
        emailVerificationTokenRepository.save(verificationToken);
        
        // 7. Supprimer le token
        emailVerificationTokenRepository.delete(verificationToken);

        log.info("✅ Vérification terminée pour l'utilisateur: {}", user.getId());
    }

    // ============================================================
    // MÉTHODES PRIVÉES
    // ============================================================

    private void uploadAndSetProfilePhoto(Utilisateur user, MultipartFile photo) {
        try {
            log.info("📤 Upload photo de profil vers file-service...");
            
            var response = fileServiceClient.uploadFile(photo, "PHOTO_PROFIL", user.getId());
            
            if (user.getPhotoProfilFileId() != null) {
                try {
                    fileServiceClient.deleteFile(user.getPhotoProfilFileId());
                } catch (Exception e) {
                    log.warn("⚠️ Impossible de supprimer l'ancienne photo: {}", e.getMessage());
                }
            }
            
            user.setPhotoProfilUrl(response.getUrl());
            user.setPhotoProfilFileId(response.getId());
            log.info("✅ Photo de profil mise à jour: {}", response.getUrl());
            
        } catch (Exception e) {
            log.error("❌ Erreur upload photo profil: {}", e.getMessage());
            user.setPhotoProfilUrl(generateDefaultAvatar(user));
        }
    }

    private void uploadAndSetCoverPhoto(Utilisateur user, MultipartFile photo) {
        try {
            log.info("📤 Upload photo de couverture vers file-service...");
            
            var response = fileServiceClient.uploadFile(photo, "PHOTO_COUVERTURE", user.getId());

            if (user.getPhotoCouvertureFileId() != null) {
                try {
                    fileServiceClient.deleteFile(user.getPhotoCouvertureFileId());
                } catch (Exception e) {
                    log.warn("⚠️ Impossible de supprimer l'ancienne photo de couverture: {}", e.getMessage());
                }
            }

            user.setPhotoCouvertureUrl(response.getUrl());
            user.setPhotoCouvertureFileId(response.getId());
            log.info("✅ Photo de couverture mise à jour: {}", response.getUrl());
            
        } catch (Exception e) {
            log.error("❌ Erreur upload photo couverture: {}", e.getMessage());
        }
    }

    private String generateDefaultAvatar(Utilisateur user) {
        String prenom = user.getPrenom() != null ? user.getPrenom() : "";
        String nom = user.getNom() != null ? user.getNom() : "User";
        return "https://ui-avatars.com/api/?name=" + prenom + "+" + nom + "&background=6366f1&color=fff&size=128";
    }

    private void updateRoleSpecificFields(Utilisateur user, UpdateProfileRequest request) {
        switch (user.getRole()) {
            case CANDIDAT:
                Candidat candidat = (Candidat) user;
                if (request.getNiveauEtude() != null) {
                    try {
                        candidat.setNiveauEtude(NiveauEtude.valueOf(request.getNiveauEtude()));

                    } catch (IllegalArgumentException e) {
                        log.warn("⚠️ Niveau d'étude invalide: {}", request.getNiveauEtude());
                    }
                }
                if (request.getTitre() != null)  ((Candidat) user).setTitre(request.getTitre());

                if (request.getNiveauExperience() != null) {
                    try {
                        candidat.setNiveauExperience(NiveauExperience.valueOf(request.getNiveauExperience()));
                    } catch (IllegalArgumentException e) {
                        log.warn("⚠️ Niveau d'expérience invalide: {}", request.getNiveauExperience());
                    }
                }
                if (request.getCompetences() != null) {
                    candidat.setCompetences(request.getCompetences());
                }
                break;

            case RECRUTEUR:
                Recruteur recruteur = (Recruteur) user;
                if (request.getPoste() != null) {
                    recruteur.setPoste(request.getPoste());
                }
                if (request.getEntrepriseNom() != null || request.getEntrepriseDescription() != null) {
                    Entreprise entreprise = recruteur.getEntreprise();
                    if (entreprise == null) {
                        entreprise = new Entreprise();
                    }
                    if (request.getEntrepriseNom() != null) {
                        entreprise.setNom(request.getEntrepriseNom());
                    }
                    if (request.getEntrepriseDescription() != null) {
                        entreprise.setDescription(request.getEntrepriseDescription());
                    }
                    recruteur.setEntreprise(entreprise);
                }
                break;

            case ADMINISTRATEUR:
                Administrateur admin = (Administrateur) user;
                if (request.getNiveauAcces() != null) {
                    admin.setNiveauAcces(request.getNiveauAcces());
                }
                if (request.getDepartement() != null) {
                    admin.setDepartement(request.getDepartement());
                }
                break;
        }
    }

    private UserDTO convertToDTO(Utilisateur user) {
        UserDTO.UserDTOBuilder builder = UserDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .nom(user.getNom())
                .prenom(user.getPrenom())
                .telephone(user.getTelephone())
                .dateInscription(user.getDateInscription())
                .dateDerniereConnexion(user.getDateDerniereConnexion())
                .statut(user.getStatut())
                .role(user.getRole())
                .estActif(user.getEstActif())
                .bio(user.getBio())
                .website(user.getWebsite())
                .localisation(user.getLocalisation())
                .disponibilite(user.getDisponibilite())
                .photoProfilUrl(user.getPhotoProfilUrl())
                .photoProfilFileId(user.getPhotoProfilFileId())
                .photoCouvertureUrl(user.getPhotoCouvertureUrl())
                .photoCouvertureFileId(user.getPhotoCouvertureFileId());

        if (user instanceof Candidat) {
            Candidat c = (Candidat) user;
            builder.niveauEtude(c.getNiveauEtude() != null ? c.getNiveauEtude().name() : null)
                   .niveauExperience(c.getNiveauExperience() != null ? c.getNiveauExperience().name() : null)
                   .titre(c.getTitre())
                   .cvPrincipalId(c.getCvPrincipalId());
        } else if (user instanceof Recruteur) {
            Recruteur r = (Recruteur) user;
            builder.poste(r.getPoste());
            if (r.getEntreprise() != null) {
                builder.entrepriseNom(r.getEntreprise().getNom());
                builder.entrepriseDescription(r.getEntreprise().getDescription());
            }
        } else if (user instanceof Administrateur) {
            Administrateur a = (Administrateur) user;
            builder.niveauAcces(a.getNiveauAcces())
                   .departement(a.getDepartement());
        }

        return builder.build();
    }
}