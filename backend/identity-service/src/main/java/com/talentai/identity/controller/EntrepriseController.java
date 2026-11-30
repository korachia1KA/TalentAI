package com.talentai.identity.controller;

import com.talentai.identity.dto.EntrepriseRequest;
import com.talentai.identity.dto.EntrepriseResponse;
import com.talentai.identity.entity.Recruteur;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.service.EntrepriseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import com.talentai.identity.entity.Recruteur;  // ✅ AJOUTER L'IMPORT

import com.talentai.identity.repository.RecruteurRepository;  // ✅ AJOUTER L'IMPORT
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/entreprises")
@RequiredArgsConstructor
@Slf4j
public class EntrepriseController {

    private final EntrepriseService entrepriseService;

    // ============================================================
    // ✅ ROUTES SPÉCIFIQUES "/me" - DOIVENT ÊTRE AVANT "/{id}"
    // ============================================================
    
    @GetMapping("/me")
    public ResponseEntity<EntrepriseResponse> getMyEntreprise() {
        log.info("📋 Récupération de l'entreprise du recruteur connecté");
        
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new RuntimeException("Utilisateur non authentifié");
        }
        
        Object principal = auth.getPrincipal();
        if (!(principal instanceof Utilisateur)) {
            throw new RuntimeException("Utilisateur non reconnu");
        }
        
        Utilisateur user = (Utilisateur) principal;
        
        if (user instanceof Recruteur recruteur) {
            if (recruteur.getEntreprise() == null) {
                throw new RuntimeException("Aucune entreprise associée à ce recruteur");
            }
            return ResponseEntity.ok(entrepriseService.getEntrepriseById(recruteur.getEntreprise().getId()));
        } else {
            throw new RuntimeException("Seul un recruteur peut récupérer son entreprise");
        }
    }

    @PutMapping("/me")
    public ResponseEntity<EntrepriseResponse> updateMyEntreprise(
            @Valid @RequestBody EntrepriseRequest request) {
        log.info("✏️ Mise à jour de l'entreprise du recruteur connecté");
        
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new RuntimeException("Utilisateur non authentifié");
        }
        
        Object principal = auth.getPrincipal();
        if (!(principal instanceof Utilisateur)) {
            throw new RuntimeException("Utilisateur non reconnu");
        }
        
        Utilisateur user = (Utilisateur) principal;
        
        if (user instanceof Recruteur recruteur) {
            if (recruteur.getEntreprise() == null) {
                throw new RuntimeException("Aucune entreprise associée à ce recruteur");
            }
            UUID entrepriseId = recruteur.getEntreprise().getId();
            return ResponseEntity.ok(entrepriseService.updateEntreprise(entrepriseId, request));
        } else {
            throw new RuntimeException("Seul un recruteur peut modifier son entreprise");
        }
    }

    @PatchMapping(value = "/me/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<EntrepriseResponse> uploadLogo(@RequestParam("logo") MultipartFile logo) {
        log.info("📤 Upload du logo pour l'entreprise du recruteur connecté");
        
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();
        
        if (user instanceof Recruteur recruteur) {
            if (recruteur.getEntreprise() == null) {
                throw new RuntimeException("Aucune entreprise associée à ce recruteur");
            }
            UUID entrepriseId = recruteur.getEntreprise().getId();
            return ResponseEntity.ok(entrepriseService.uploadLogo(entrepriseId, logo));
        } else {
            throw new RuntimeException("Seul un recruteur peut uploader un logo d'entreprise");
        }
    }

    @DeleteMapping("/me/logo")
    public ResponseEntity<Void> deleteLogo() {
        log.info("🗑️ Suppression du logo pour l'entreprise du recruteur connecté");
        
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();
        
        if (user instanceof Recruteur recruteur) {
            if (recruteur.getEntreprise() == null) {
                throw new RuntimeException("Aucune entreprise associée à ce recruteur");
            }
            UUID entrepriseId = recruteur.getEntreprise().getId();
            entrepriseService.deleteLogo(entrepriseId);
            return ResponseEntity.noContent().build();
        } else {
            throw new RuntimeException("Seul un recruteur peut supprimer le logo d'entreprise");
        }
    }

    // ============================================================
    // ✅ NOUVEAU : RÉCUPÉRER UNE ENTREPRISE PAR ID DE RECRUTEUR
    // ============================================================
    @GetMapping("/recruteur/{recruteurId}")
    public ResponseEntity<EntrepriseResponse> getEntrepriseByRecruteurId(@PathVariable UUID recruteurId) {
        log.info("🔍 Récupération de l'entreprise du recruteur: {}", recruteurId);
        return ResponseEntity.ok(entrepriseService.getEntrepriseByRecruteurId(recruteurId));
    }

    // ============================================================
    // ROUTES CRUD STANDARD (avec ID)
    // ============================================================

    @GetMapping
    public ResponseEntity<List<EntrepriseResponse>> getAllEntreprises() {
        return ResponseEntity.ok(entrepriseService.getAllEntreprises());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EntrepriseResponse> getEntrepriseById(@PathVariable UUID id) {
        log.info("🔍 Récupération de l'entreprise par ID: {}", id);
        return ResponseEntity.ok(entrepriseService.getEntrepriseById(id));
    }

    @PostMapping
    public ResponseEntity<EntrepriseResponse> createEntreprise(
            @Valid @RequestBody EntrepriseRequest request) {
        log.info("📝 Création d'une entreprise: {}", request.getNom());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(entrepriseService.createEntreprise(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EntrepriseResponse> updateEntreprise(
            @PathVariable UUID id,
            @Valid @RequestBody EntrepriseRequest request) {
        log.info("✏️ Mise à jour de l'entreprise: {}", id);
        return ResponseEntity.ok(entrepriseService.updateEntreprise(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEntreprise(@PathVariable UUID id) {
        log.info("🗑️ Suppression de l'entreprise: {}", id);
        entrepriseService.deleteEntreprise(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping(value = "/{entrepriseId}/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<EntrepriseResponse> uploadLogoForEntreprise(
            @PathVariable UUID entrepriseId,
            @RequestParam("logo") MultipartFile logo) {
        log.info("📤 Upload du logo pour l'entreprise: {}", entrepriseId);
        return ResponseEntity.ok(entrepriseService.uploadLogo(entrepriseId, logo));
    }

    @DeleteMapping("/{entrepriseId}/logo")
    public ResponseEntity<Void> deleteLogoForEntreprise(@PathVariable UUID entrepriseId) {
        log.info("🗑️ Suppression du logo pour l'entreprise: {}", entrepriseId);
        entrepriseService.deleteLogo(entrepriseId);
        return ResponseEntity.noContent().build();
    }
}