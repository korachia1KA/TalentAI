// src/main/java/com/talentai/identity/controller/ProfileController.java
package com.talentai.identity.controller;

import com.talentai.identity.dto.ChangeEmailRequest;
import com.talentai.identity.dto.ChangePasswordRequest;
import com.talentai.identity.dto.UpdateProfileRequest;
import com.talentai.identity.dto.UserDTO;
import com.talentai.identity.dto.VerifyEmailRequest;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/users/me")
@RequiredArgsConstructor
@Slf4j
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public ResponseEntity<UserDTO> getMyProfile() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();
        return ResponseEntity.ok(profileService.getMyProfile(user.getId()));
    }

    @PutMapping
    public ResponseEntity<UserDTO> updateProfile(@RequestBody UpdateProfileRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();
        return ResponseEntity.ok(profileService.updateProfile(user.getId(), request));
    }

    @PatchMapping(value = "/photo-profil", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UserDTO> updateProfilePhoto(@RequestParam("photo") MultipartFile photo) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();
        return ResponseEntity.ok(profileService.updateProfilePhoto(user.getId(), photo));
    }

    @PatchMapping(value = "/photo-couverture", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UserDTO> updateCoverPhoto(@RequestParam("photo") MultipartFile photo) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();
        return ResponseEntity.ok(profileService.updateCoverPhoto(user.getId(), photo));
    }

    @DeleteMapping("/photo-profil")
    public ResponseEntity<Void> deleteProfilePhoto() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();
        profileService.deleteProfilePhoto(user.getId());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/photo-couverture")
    public ResponseEntity<Void> deleteCoverPhoto() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();
        profileService.deleteCoverPhoto(user.getId());
        return ResponseEntity.noContent().build();
    }

    // ✅ CHANGER LE MOT DE PASSE
    @PutMapping("/password")
    public ResponseEntity<?> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();

        log.info("🔐 Demande de changement de mot de passe pour: {}", user.getEmail());
        profileService.changePassword(user.getId(), request);

        return ResponseEntity.ok(Map.of(
                "message", "Mot de passe changé avec succès"
        ));
    }

    // ✅ CHANGER L'EMAIL
    @PutMapping("/email")
    public ResponseEntity<?> changeEmail(@Valid @RequestBody ChangeEmailRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();

        log.info("📧 Demande de changement d'email pour: {}", user.getEmail());
        profileService.changeEmail(user.getId(), request);

        return ResponseEntity.ok(Map.of(
                "message", "Un email de vérification a été envoyé à " + request.getNewEmail()
        ));
    }

    // ✅ VÉRIFIER L'EMAIL
    @PostMapping("/email/verify")
    public ResponseEntity<?> verifyEmailChange(@Valid @RequestBody VerifyEmailRequest request) {
        log.info("✅ Vérification du changement d'email avec token: {}", request.getToken());
        profileService.verifyEmailChange(request.getToken());

        return ResponseEntity.ok(Map.of(
                "message", "Email changé avec succès"
        ));
    }
}