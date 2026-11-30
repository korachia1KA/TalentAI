package com.talentai.offer.controller;

import com.talentai.offer.dto.request.CompetenceRequest;
import com.talentai.offer.dto.response.CompetenceResponse;
import com.talentai.offer.service.CompetenceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/offer/competences")
@RequiredArgsConstructor
@Slf4j
public class CompetenceController {

    private final CompetenceService competenceService;

    // ============================================================
    // ENDPOINTS ADMIN (CRUD complet)
    // ============================================================

    @PostMapping
    public ResponseEntity<CompetenceResponse> createCompetence(
            @Valid @RequestBody CompetenceRequest request) {
        CompetenceResponse response = competenceService.createCompetence(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<CompetenceResponse>> getAllCompetences() {
        return ResponseEntity.ok(competenceService.getAllCompetences());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CompetenceResponse> getCompetenceById(@PathVariable UUID id) {
        return ResponseEntity.ok(competenceService.getCompetenceById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CompetenceResponse> updateCompetence(
            @PathVariable UUID id,
            @Valid @RequestBody CompetenceRequest request) {
        return ResponseEntity.ok(competenceService.updateCompetence(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCompetence(@PathVariable UUID id) {
        competenceService.deleteCompetence(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public ResponseEntity<List<CompetenceResponse>> searchCompetence(@RequestParam String nom) {
        return ResponseEntity.ok(competenceService.searchByNom(nom));
    }

    // ============================================================
    // ENDPOINTS DE PROPOSITION ET VALIDATION
    // ============================================================

    @PostMapping("/proposer")
    public ResponseEntity<CompetenceResponse> proposerCompetence(
            @Valid @RequestBody CompetenceRequest request) {
        CompetenceResponse response = competenceService.proposerCompetence(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/attente")
    public ResponseEntity<List<CompetenceResponse>> getCompetencesEnAttente() {
        return ResponseEntity.ok(competenceService.getCompetencesEnAttente());
    }

    @PutMapping("/{id}/valider")
    public ResponseEntity<Void> validerCompetence(@PathVariable UUID id) {
        competenceService.validerCompetence(id);
        return ResponseEntity.ok().build();
    }

    // ============================================================
    // ✅ NOUVEAUX ENDPOINTS - COMPÉTENCES PAR UTILISATEUR
    // ============================================================

    /**
     * Récupérer les compétences d'un utilisateur
     */
    @GetMapping("/utilisateur/{utilisateurId}")
    public ResponseEntity<List<CompetenceResponse>> getCompetencesByUtilisateurId(
            @PathVariable UUID utilisateurId) {
        log.info("📋 Récupération des compétences pour l'utilisateur: {}", utilisateurId);
        return ResponseEntity.ok(competenceService.getCompetencesByUtilisateurId(utilisateurId));
    }

    /**
     * Ajouter une compétence à un utilisateur
     */
    @PostMapping("/utilisateur/{utilisateurId}")
    public ResponseEntity<CompetenceResponse> addCompetenceToUser(
            @PathVariable UUID utilisateurId,
            @Valid @RequestBody CompetenceRequest request) {
        log.info("➕ Ajout de la compétence '{}' à l'utilisateur: {}", request.getNom(), utilisateurId);
        request.setUtilisateurId(utilisateurId);
        CompetenceResponse response = competenceService.addCompetenceToUser(utilisateurId, request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Supprimer une compétence d'un utilisateur
     */
    @DeleteMapping("/utilisateur/{utilisateurId}/{competenceId}")
    public ResponseEntity<Void> removeCompetenceFromUser(
            @PathVariable UUID utilisateurId,
            @PathVariable UUID competenceId) {
        log.info("🗑️ Suppression de la compétence {} de l'utilisateur: {}", competenceId, utilisateurId);
        competenceService.removeCompetenceFromUser(utilisateurId, competenceId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Supprimer toutes les compétences d'un utilisateur
     */
    @DeleteMapping("/utilisateur/{utilisateurId}/all")
    public ResponseEntity<Void> removeAllCompetencesFromUser(
            @PathVariable UUID utilisateurId) {
        log.info("🗑️ Suppression de toutes les compétences de l'utilisateur: {}", utilisateurId);
        competenceService.removeAllCompetencesFromUser(utilisateurId);
        return ResponseEntity.noContent().build();
    }
}