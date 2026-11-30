package com.talentai.identity.controller;

import com.talentai.identity.dto.LoginRequest;
import com.talentai.identity.dto.RefreshTokenRequest;
import com.talentai.identity.dto.RegisterRequest;
import com.talentai.identity.entity.RefreshToken;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.entity.enums.StatutCompte;
import com.talentai.identity.repository.UtilisateurRepository;
import com.talentai.identity.service.IdentityService;
import com.talentai.identity.service.JwtService;
import com.talentai.identity.service.RefreshTokenService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Slf4j
public class AuthController {

    private final IdentityService identityService;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final AuthenticationManager authenticationManager;
    private final UtilisateurRepository utilisateurRepository;

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        log.info("Tentative d'inscription pour: {}", request.getEmail());
        try {
            Utilisateur user = identityService.register(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(user);
        } catch (Exception e) {
            log.error("Erreur lors de l'inscription: {}", e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
@PostMapping("/forgot-password")
public ResponseEntity<?> forgotPassword(@RequestParam String email) {
    try {
        identityService.requestPasswordReset(email);
    } catch (Exception e) {
        log.warn("Erreur lors de la demande de reset (email potentiellement inexistant): {}", e.getMessage());
    }
    Map<String, Object> response = new HashMap<>();
    response.put("message", "Si un compte existe avec cette adresse, un email vient de lui être envoyé.");
    response.put("success", true);
    return ResponseEntity.ok(response);
}

@PostMapping("/reset-password")
public ResponseEntity<?> resetPassword(@RequestParam String token, @RequestParam String newPassword) {
    try {
        identityService.resetPassword(token, newPassword);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Mot de passe réinitialisé avec succès.");
        response.put("success", true);
        return ResponseEntity.ok(response);
    } catch (Exception e) {
        Map<String, Object> error = new HashMap<>();
        error.put("message", e.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }
}
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        log.info("Tentative de connexion pour: {}", request.getEmail());

        // On verifie le statut du compte AVANT d'appeler authenticationManager.authenticate().
        // Si le compte est desactive (estActif=false) en attendant la verification de
        // l'email, Spring Security leve sa propre exception (DisabledException, parfois
        // enveloppee en InternalAuthenticationServiceException) avant meme d'atteindre
        // le controle personnalise plus bas : on se retrouvait alors avec le message
        // generique "Erreur lors de la connexion" au lieu du bon message. En verifiant
        // le statut ici, en amont, le bon message sort toujours, quel que soit le
        // comportement interne de Spring Security sur les comptes desactives.
        Optional<Utilisateur> utilisateurExistant = utilisateurRepository.findByEmail(request.getEmail());
        if (utilisateurExistant.isPresent()) {
            Utilisateur candidat = utilisateurExistant.get();
            if (candidat.getStatut() == StatutCompte.EN_ATTENTE_VERIFICATION) {
                Map<String, Object> error = new HashMap<>();
                error.put("message", "Veuillez vérifier votre email avant de vous connecter");
                error.put("status", "PENDING_VERIFICATION");
                error.put("email", candidat.getEmail());
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
            }
        }

        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );

            Utilisateur user = (Utilisateur) authentication.getPrincipal();

            if (user.getEstActif() == null || !user.getEstActif()) {
                Map<String, Object> error = new HashMap<>();
                error.put("message", "Compte inactif ou non vérifié");
                error.put("status", "INACTIVE");
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
            }

            if (user.getStatut() == StatutCompte.EN_ATTENTE_VERIFICATION) {
                Map<String, Object> error = new HashMap<>();
                error.put("message", "Veuillez vérifier votre email avant de vous connecter");
                error.put("status", "PENDING_VERIFICATION");
                error.put("email", user.getEmail());
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
            }

            String accessToken = jwtService.generateToken(user);
            String refreshToken = refreshTokenService.createRefreshToken(
                user,
                httpRequest.getHeader("User-Agent"),
                httpRequest.getRemoteAddr()
            ).getToken();

            try {
                user.setDateDerniereConnexion(LocalDateTime.now());
                utilisateurRepository.save(user);
            } catch (Exception e) {
                log.warn("Impossible de mettre à jour la date de connexion: {}", e.getMessage());
            }

            Map<String, Object> response = new HashMap<>();
            response.put("accessToken", accessToken);
            response.put("refreshToken", refreshToken);
            response.put("tokenType", "Bearer");
            response.put("userId", user.getId());
            response.put("email", user.getEmail());
            response.put("role", user.getRole().name());
            response.put("nom", user.getNom());
            response.put("prenom", user.getPrenom());
            response.put("telephone", user.getTelephone());
            response.put("statut", user.getStatut() != null ? user.getStatut().name() : null);
            response.put("estActif", user.getEstActif());
            response.put("dateInscription", user.getDateInscription());
            response.put("dateDerniereConnexion", user.getDateDerniereConnexion());
            response.put("expiresIn", System.currentTimeMillis() + 86400000);
            response.put("message", "Connexion réussie");
            response.put("success", true);

            return ResponseEntity.ok(response);

        } catch (BadCredentialsException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Email ou mot de passe incorrect");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);

        } catch (DisabledException e) {
            // Filet de securite : si on arrive quand meme ici (compte desactive
            // pour une autre raison que la verification email), on redirige vers
            // le meme message plutot qu'un "Compte desactive" moins actionnable.
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Veuillez vérifier votre email avant de vous connecter");
            error.put("status", "PENDING_VERIFICATION");
            error.put("email", request.getEmail());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);

        } catch (Exception e) {
            log.error("Erreur lors de la connexion: {}", e.getMessage(), e);
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Erreur lors de la connexion");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

@PostMapping("/refresh-token")
public ResponseEntity<?> refreshToken(@Valid @RequestBody RefreshTokenRequest request, HttpServletRequest httpRequest) {
    log.info("Tentative de rafraîchissement de token");

    try {
        String refreshToken = request.getRefreshToken();
        
        // 1. Vérifier le refresh token
        RefreshToken token = refreshTokenService.findByToken(refreshToken)
                .orElseThrow(() -> new RuntimeException("Refresh token non trouvé"));

        // 2. Vérifier l'expiration
        RefreshToken verifiedToken = refreshTokenService.verifyExpiration(token);
        
        // 3. ✅ CHARGER L'UTILISATEUR AVEC LA SESSION
        Utilisateur user = verifiedToken.getUser();
        // Forcer le chargement de l'utilisateur
        user = utilisateurRepository.findById(user.getId())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        
        // 4. Révoquer l'ancien refresh token
        refreshTokenService.revokeToken(refreshToken);
        
        // 5. Créer un nouveau refresh token
        String newAccessToken = jwtService.generateToken(user);
        String newRefreshToken = refreshTokenService.createRefreshToken(
            user,
            httpRequest.getHeader("User-Agent"),
            httpRequest.getRemoteAddr()
        ).getToken();

        log.info("Token rafraîchi pour: {}", user.getEmail());

        Map<String, Object> response = new HashMap<>();
        response.put("accessToken", newAccessToken);
        response.put("refreshToken", newRefreshToken);
        response.put("tokenType", "Bearer");
        response.put("userId", user.getId());
        response.put("email", user.getEmail());
        response.put("role", user.getRole().name());
        response.put("nom", user.getNom());
        response.put("prenom", user.getPrenom());
        response.put("expiresIn", System.currentTimeMillis() + 86400000);
        response.put("message", "Token rafraîchi avec succès");
        response.put("success", true);

        return ResponseEntity.ok(response);

    } catch (Exception e) {
        log.error("Erreur lors du refresh token: {}", e.getMessage(), e);
        Map<String, Object> error = new HashMap<>();
        error.put("message", "Refresh token invalide ou expiré");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
    }
}

    @PostMapping("/logout")
    public ResponseEntity<?> logout(@RequestBody(required = false) RefreshTokenRequest request) {
        try {
            if (request != null && request.getRefreshToken() != null) {
                refreshTokenService.revokeToken(request.getRefreshToken());
            }
            SecurityContextHolder.clearContext();
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Déconnexion réussie");
            response.put("success", true);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Erreur lors de la déconnexion");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @GetMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestParam String token) {
        try {
            identityService.verifierEmail(token);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Votre email a été vérifié avec succès !");
            response.put("success", true);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<?> resendVerification(@RequestParam String email) {
        try {
            identityService.renvoyerEmailVerification(email);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Un nouvel email de vérification a été envoyé.");
            response.put("success", true);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
}