package com.talentai.identity.service;

import com.talentai.identity.event.*;
import com.talentai.identity.service.JwtService;
import com.talentai.identity.dto.LoginRequest;
import com.talentai.identity.dto.LoginResponse;
import com.talentai.identity.dto.RegisterRequest;
import com.talentai.identity.entity.*;
import com.talentai.identity.entity.enums.*;
import com.talentai.identity.exception.EmailAlreadyExistsException;
import com.talentai.identity.exception.ResourceNotFoundException;
import com.talentai.identity.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class IdentityServiceImpl implements IdentityService {

    private final UtilisateurRepository utilisateurRepository;
    private final CandidatRepository candidatRepository;
    private final RecruteurRepository recruteurRepository;
    private final AdministrateurRepository administrateurRepository;
    private final EntrepriseRepository entrepriseRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final TokenGenerator tokenGenerator;
    private final EventPublisher eventPublisher;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    
    @org.springframework.beans.factory.annotation.Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Override
    @Transactional
    public Utilisateur register(RegisterRequest request) {
        log.info("📝 Inscription d'un nouvel utilisateur : {}", request.getEmail());

        if (utilisateurRepository.existsByEmail(request.getEmail())) {
            throw new EmailAlreadyExistsException("L'adresse email " + request.getEmail() + " est déjà utilisée.");
        }

        if (request.getRole() == null || request.getRole().isBlank()) {
            throw new IllegalArgumentException("Le rôle est obligatoire pour l'inscription.");
        }

        String encodedPassword = passwordEncoder.encode(request.getPassword());

        Utilisateur user;

        if (request.getRole().equals(Role.CANDIDAT.name())) {
            Candidat candidat = new Candidat();
            candidat.setRole(Role.CANDIDAT);
            candidat.setPhotoProfilUrl(
                request.getPhotoProfilUrl() != null && !request.getPhotoProfilUrl().isEmpty() 
                    ? request.getPhotoProfilUrl() 
                    : "default-profile.png"
            );
            candidat.setNiveauEtude(
                request.getNiveauEtude() != null 
                    ? request.getNiveauEtude() 
                    : NiveauEtude.BAC
            );
            candidat.setNiveauExperience(
                request.getNiveauExperience() != null 
                    ? request.getNiveauExperience() 
                    : NiveauExperience.DEBUTANT
            );
            candidat.setDisponible(
                request.getDisponible() != null 
                    ? request.getDisponible() 
                    : true
            );
            candidat.setCvPrincipalId(null);
            candidat.setLettreMotivationDefautId(null);
            
            if (request.getAdresse() != null) {
                candidat.setAdresse(request.getAdresse());
            } else {
                Adresse adresseDefault = new Adresse();
                adresseDefault.setRue("Non spécifiée");
                adresseDefault.setVille("Non spécifiée");
                adresseDefault.setCodePostal("00000");
                adresseDefault.setPays("Non spécifié");
                adresseDefault.setLatitude(0.0);
                adresseDefault.setLongitude(0.0);
                candidat.setAdresse(adresseDefault);
            }
            user = candidat;
            log.info("✅ Utilisateur CANDIDAT créé");

        } else if (request.getRole().equals(Role.RECRUTEUR.name())) {
            Recruteur recruteur = new Recruteur();
            recruteur.setRole(Role.RECRUTEUR);
            recruteur.setPoste(
                request.getPoste() != null && !request.getPoste().isEmpty() 
                    ? request.getPoste() 
                    : "Recruteur"
            );
            recruteur.setVerifieParAdmin(false);

            if (request.getEntrepriseNom() != null && !request.getEntrepriseNom().isBlank()) {
                Entreprise entreprise = entrepriseRepository.findByNomIgnoreCase(request.getEntrepriseNom())
                        .orElseGet(() -> {
                            Entreprise newEnt = new Entreprise();
                            newEnt.setNom(request.getEntrepriseNom());
                            newEnt.setVerifiee(false);
                            newEnt.setSecteurActivite("Non spécifié");
                            newEnt.setSiteWeb(null);
                            newEnt.setLogoUrl(null);
                            newEnt.setDescription(null);
                            newEnt.setNumeroRegistreCommerce(null);
                            return entrepriseRepository.save(newEnt);
                        });
                recruteur.setEntreprise(entreprise);
            }
            user = recruteur;
            log.info("✅ Utilisateur RECRUTEUR créé");

        } else if (request.getRole().equals(Role.ADMINISTRATEUR.name())) {
            Administrateur admin = new Administrateur();
            admin.setRole(Role.ADMINISTRATEUR);
            admin.setNiveauAcces(
                request.getNiveauAcces() != null && !request.getNiveauAcces().isEmpty() 
                    ? request.getNiveauAcces() 
                    : "REGULAR"
            );
            user = admin;
            log.info("✅ Utilisateur ADMINISTRATEUR créé");

        } else {
            throw new IllegalArgumentException("Rôle non supporté : " + request.getRole());
        }

        user.setEmail(request.getEmail());
        user.setMotDePasseHash(encodedPassword);
        user.setNom(
            request.getNom() != null && !request.getNom().isEmpty() 
                ? request.getNom() 
                : "Nom par défaut"
        );
        user.setPrenom(
            request.getPrenom() != null && !request.getPrenom().isEmpty() 
                ? request.getPrenom() 
                : "Prénom par défaut"
        );
        user.setTelephone(
            request.getTelephone() != null && !request.getTelephone().isEmpty() 
                ? request.getTelephone() 
                : "0600000000"
        );
        user.setDateInscription(LocalDateTime.now());
        user.setDateDerniereConnexion(null);
        user.setStatut(StatutCompte.EN_ATTENTE_VERIFICATION);
        user.setEstActif(false);
        user.setRefreshTokens(null);
        user.setPasswordResetTokens(null);

        if (request.getAccepteRGPD() != null && request.getAccepteRGPD()) {
            ConsentementRGPD consent = new ConsentementRGPD();
            consent.setType(TypeConsentement.TRAITEMENT_DONNEES_CANDIDATURE);
            consent.setAccorde(true);
            consent.setVersionPolitique("v1.0");
            consent.setDateConsentement(LocalDateTime.now());
            consent.setDateRetrait(null);
            consent.setUtilisateur(user);
            user.setConsentements(List.of(consent));
        } else {
            user.setConsentements(null);
        }

        Utilisateur savedUser = utilisateurRepository.save(user);
        if (request.getRole().equals(Role.RECRUTEUR.name())) {
            Recruteur recruteur = (Recruteur) user;
            String entrepriseNom = recruteur.getEntreprise() != null ?
                    recruteur.getEntreprise().getNom() : "Non renseignée";

            // ✅ Publier l'événement pour notifier les admins
            NouveauRecruteurEvent event = NouveauRecruteurEvent.builder()
                    .recruteurId(savedUser.getId())
                    .nomRecruteur(savedUser.getPrenom() + " " + savedUser.getNom())
                    .emailRecruteur(savedUser.getEmail())
                    .entreprise(entrepriseNom)
                    .dateInscription(savedUser.getDateInscription())
                    .build();

            eventPublisher.publierNouveauRecruteur(event);
            log.info("📤 Événement nouveau recruteur envoyé pour: {}", savedUser.getEmail());
        }

        log.info("💾 Utilisateur sauvegardé avec ID : {}, Rôle : {}", savedUser.getId(), savedUser.getRole());

        String token = tokenGenerator.generateToken();
        EmailVerificationToken verificationToken = new EmailVerificationToken();
        verificationToken.setToken(token);
        verificationToken.setUtilisateur(savedUser);
        verificationToken.setDateExpiration(LocalDateTime.now().plusHours(24));
        verificationToken.setUtilise(false);
        emailVerificationTokenRepository.save(verificationToken);
        log.info("🔑 Token de vérification généré pour : {}", savedUser.getEmail());

        String baseUrl = "http://localhost:8080/api/v1/auth/verify-email";
        EmailVerificationEvent event = EmailVerificationEvent.builder()
                .utilisateurId(savedUser.getId())
                .email(savedUser.getEmail())
                .prenom(savedUser.getPrenom())
                .token(token)
                .tokenUrl(baseUrl + "?token=" + token)
                .build();
        eventPublisher.publierVerificationEmail(event);
        log.info("📧 Email de vérification envoyé à : {}", savedUser.getEmail());

        // ✅ PUBLIER ÉVÉNEMENT UTILISATEUR CRÉÉ POUR LE DASHBOARD
        UserEvent userEvent = UserEvent.builder()
                .userId(savedUser.getId())
                .email(savedUser.getEmail())
                .role(savedUser.getRole().name())
                .eventType("REGISTER")
                .estActif(savedUser.getEstActif())
                .timestamp(LocalDateTime.now())
                .build();
        kafkaTemplate.send("user.events", userEvent);
        log.info("📤 Événement utilisateur REGISTER envoyé");

        return savedUser;
    }

    @Override
    @Transactional
    public LoginResponse login(LoginRequest request) {
        log.info("🔐 Tentative de connexion : {}", request.getEmail());

        Utilisateur user = utilisateurRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'email: " + request.getEmail()));

        if (user.getEstActif() != null && !user.getEstActif()) {
            if (user.getStatut() == StatutCompte.EN_ATTENTE_VERIFICATION) {
                throw new DisabledException("Votre compte n'a pas encore été vérifié. Veuillez vérifier votre email.");
            }
            throw new DisabledException("Le compte utilisateur est désactivé/verrouillé.");
        }

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        String jwtToken = jwtService.generateToken(user);

        user.setDateDerniereConnexion(LocalDateTime.now());
        utilisateurRepository.save(user);

        log.info("✅ Connexion réussie : {}", request.getEmail());
        return new LoginResponse(jwtToken, user.getId(), user.getEmail(), user.getRole());
    }

    @Override
    @Transactional
    public Utilisateur updateStatus(UUID id, Boolean estActif) {
        log.info("🔄 Mise à jour du statut de l'utilisateur : {}", id);

        Utilisateur user = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'id: " + id));

        user.setEstActif(estActif != null ? estActif : true);
        if (user.getEstActif()) {
            user.setStatut(StatutCompte.ACTIF);
        } else {
            user.setStatut(StatutCompte.SUSPENDU);
        }

        Utilisateur updatedUser = utilisateurRepository.save(user);
        log.info("✅ Statut mis à jour : {}", updatedUser.getStatut());

        // ✅ PUBLIER ÉVÉNEMENT UPDATE_STATUS POUR LE DASHBOARD
        UserEvent userEvent = UserEvent.builder()
                .userId(updatedUser.getId())
                .email(updatedUser.getEmail())
                .role(updatedUser.getRole().name())
                .eventType("UPDATE_STATUS")
                .estActif(updatedUser.getEstActif())
                .timestamp(LocalDateTime.now())
                .build();
        kafkaTemplate.send("user.events", userEvent);
        log.info("📤 Événement utilisateur UPDATE_STATUS envoyé");

        return updatedUser;
    }

    @Override
    @Transactional
    public void verifierEmail(String token) {
        log.info("🔍 Vérification du token : {}", token);

        EmailVerificationToken verificationToken = emailVerificationTokenRepository
                .findByToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("Token de vérification invalide."));

        if (verificationToken.getUtilise()) {
            throw new IllegalArgumentException("Ce token a déjà été utilisé.");
        }

        if (verificationToken.getDateExpiration().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Ce token de vérification a expiré.");
        }

        Utilisateur user = verificationToken.getUtilisateur();
        user.setEstActif(true);
        user.setStatut(StatutCompte.ACTIF);
        utilisateurRepository.save(user);

        verificationToken.setUtilise(true);
        emailVerificationTokenRepository.save(verificationToken);

        log.info("✅ Email vérifié avec succès pour : {}", user.getEmail());

        // ✅ PUBLIER ÉVÉNEMENT UPDATE_STATUS POUR LE DASHBOARD
        UserEvent userEvent = UserEvent.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .role(user.getRole().name())
                .eventType("UPDATE_STATUS")
                .estActif(user.getEstActif())
                .timestamp(LocalDateTime.now())
                .build();
        kafkaTemplate.send("user.events", userEvent);
        log.info("📤 Événement utilisateur UPDATE_STATUS (verification email) envoyé");
    }

    @Override
    @Transactional
    public void updateLastLogin(UUID userId) {
        Utilisateur user = utilisateurRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));
        user.setDateDerniereConnexion(LocalDateTime.now());
        utilisateurRepository.save(user);
        log.info("Date de dernière connexion mise à jour pour: {}", user.getEmail());
    }

    @Override
    @Transactional
    public void requestPasswordReset(String email) {
        log.info("Demande de réinitialisation de mot de passe pour: {}", email);

        utilisateurRepository.findByEmail(email).ifPresentOrElse(user -> {
            passwordResetTokenRepository.deleteByUtilisateurId(user.getId());

            String token = tokenGenerator.generateToken();
            PasswordResetToken resetToken = new PasswordResetToken();
            resetToken.setToken(token);
            resetToken.setUtilisateur(user);
            resetToken.setDateExpiration(LocalDateTime.now().plusMinutes(10));
            resetToken.setUtilise(false);
            passwordResetTokenRepository.save(resetToken);
            log.info("🔑 Token de réinitialisation généré pour: {}", email);

            String tokenUrl = frontendUrl + "/reinitialiser-mot-de-passe?token=" + token;
            PasswordResetRequestedEvent event = PasswordResetRequestedEvent.builder()
                    .utilisateurId(user.getId())
                    .email(user.getEmail())
                    .prenom(user.getPrenom())
                    .token(token)
                    .tokenUrl(tokenUrl)
                    .build();
            eventPublisher.publierResetMotDePasse(event);
            log.info("📧 Email de réinitialisation envoyé à: {}", email);
        }, () -> log.info("ℹ️ Demande de reset pour un email inconnu (ignorée silencieusement): {}", email));
    }

    @Override
    @Transactional
    public void resetPassword(String token, String newPassword) {
        log.info("Tentative de réinitialisation de mot de passe avec token: {}", token);

        PasswordResetToken resetToken = passwordResetTokenRepository.findByToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("Token de réinitialisation invalide."));

        if (Boolean.TRUE.equals(resetToken.getUtilise())) {
            throw new IllegalArgumentException("Ce lien de réinitialisation a déjà été utilisé.");
        }
        if (resetToken.getDateExpiration().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Ce lien de réinitialisation a expiré.");
        }

        Utilisateur user = resetToken.getUtilisateur();
        user.setMotDePasseHash(passwordEncoder.encode(newPassword));
        utilisateurRepository.save(user);

        resetToken.setUtilise(true);
        passwordResetTokenRepository.save(resetToken);

        log.info("✅ Mot de passe réinitialisé avec succès pour: {}", user.getEmail());
    }

    @Override
    @Transactional
    public void renvoyerEmailVerification(String email) {
        log.info("📧 Demande de renvoi de vérification pour : {}", email);

        Utilisateur user = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Aucun utilisateur trouvé avec cet email."));

        if (user.getEstActif()) {
            throw new IllegalArgumentException("Cet email est déjà vérifié.");
        }

        emailVerificationTokenRepository.deleteByUtilisateurId(user.getId());
        log.info("🗑️ Ancien token supprimé pour : {}", user.getId());

        String token = tokenGenerator.generateToken();
        EmailVerificationToken verificationToken = new EmailVerificationToken();
        verificationToken.setToken(token);
        verificationToken.setUtilisateur(user);
        verificationToken.setDateExpiration(LocalDateTime.now().plusHours(24));
        verificationToken.setUtilise(false);
        emailVerificationTokenRepository.save(verificationToken);
        log.info("🔑 Nouveau token généré pour : {}", user.getId());

        String baseUrl = "http://localhost:8080/api/v1/auth/verify-email";
        EmailVerificationEvent event = EmailVerificationEvent.builder()
                .utilisateurId(user.getId())
                .email(user.getEmail())
                .prenom(user.getPrenom())
                .token(token)
                .tokenUrl(baseUrl + "?token=" + token)
                .build();
        eventPublisher.publierVerificationEmail(event);

        log.info("📧 Nouvel email de vérification envoyé à : {}", email);
    }
}