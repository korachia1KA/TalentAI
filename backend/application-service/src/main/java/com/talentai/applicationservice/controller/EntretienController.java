// src/main/java/com/talentai/applicationservice/controller/EntretienController.java
package com.talentai.applicationservice.controller;

import com.talentai.applicationservice.dto.*;
import com.talentai.applicationservice.service.EntretienService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/entretiens")
@RequiredArgsConstructor
@Slf4j
public class EntretienController {

    private final EntretienService entretienService;

    // ============================================================
    // PLANIFIER
    // ============================================================
    @PostMapping
    public ResponseEntity<EntretienDTO> planifierEntretien(
            @RequestHeader("X-User-Id") UUID recruteurId,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
            @Valid @RequestBody PlanifierEntretienRequest request) {

        // ✅ Extraire le token JWT du header Authorization
        String token = null;
        if (authorization != null && authorization.startsWith("Bearer ")) {
            token = authorization.substring(7);
        }

        log.info("📅 Planification d'un entretien par le recruteur: {}", recruteurId);
        log.info("📋 Données reçues: candidatureId={}, date={}, type={}",
                request.getCandidatureId(),
                request.getDateHeure(),
                request.getType());

        try {
            EntretienDTO result = entretienService.planifierEntretien(request, recruteurId, token);
            return ResponseEntity.status(HttpStatus.CREATED).body(result);
        } catch (Exception e) {
            log.error("❌ Erreur lors de la planification: {}", e.getMessage(), e);
            throw e;
        }
    }

    // ============================================================
    // RÉCUPÉRER - CANDIDAT
    // ============================================================
    @GetMapping("/candidat")
    public ResponseEntity<List<EntretienDTO>> getEntretiensByCandidat(
            @RequestHeader("X-User-Id") UUID candidatId) {
        log.info("📋 Récupération des entretiens pour le candidat: {}", candidatId);
        return ResponseEntity.ok(entretienService.getEntretiensByCandidat(candidatId));
    }

    // ============================================================
    // RÉCUPÉRER - RECRUTEUR
    // ============================================================
    @GetMapping("/recruteur")
    public ResponseEntity<List<EntretienDTO>> getEntretiensByRecruteur(
            @RequestHeader("X-User-Id") UUID recruteurId) {
        log.info("📋 Récupération des entretiens pour le recruteur: {}", recruteurId);
        return ResponseEntity.ok(entretienService.getEntretiensByRecruteur(recruteurId));
    }

    // ============================================================
    // RÉCUPÉRER - TOUS (ADMIN)
    // ============================================================
    @GetMapping("/all")
    public ResponseEntity<List<EntretienDTO>> getAllEntretiens(
            @RequestHeader("X-User-Id") UUID adminId,
            @RequestParam(required = false) UUID candidatId,
            @RequestParam(required = false) UUID recruteurId,
            @RequestParam(required = false) UUID offreId,
            @RequestParam(required = false) String statut,
            @RequestParam(required = false) String dateDebut,
            @RequestParam(required = false) String dateFin) {

        log.info("📋 Récupération de tous les entretiens (admin: {})", adminId);

        FiltreEntretienRequest filtres = FiltreEntretienRequest.builder()
                .candidatId(candidatId)
                .recruteurId(recruteurId)
                .offreId(offreId)
                .statut(statut)
                .dateDebut(dateDebut != null ? java.time.LocalDate.parse(dateDebut) : null)
                .dateFin(dateFin != null ? java.time.LocalDate.parse(dateFin) : null)
                .build();

        return ResponseEntity.ok(entretienService.getEntretiensByFiltres(filtres));
    }

    // ============================================================
    // RÉCUPÉRER - PAR ID
    // ============================================================
    @GetMapping("/{id}")
    public ResponseEntity<EntretienDTO> getEntretienById(@PathVariable UUID id) {
        return ResponseEntity.ok(entretienService.getEntretienById(id));
    }

    // ============================================================
    // MODIFIER
    // ============================================================
    @PutMapping("/{id}")
    public ResponseEntity<EntretienDTO> modifierEntretien(
            @PathVariable UUID id,
            @RequestHeader("X-User-Id") UUID recruteurId,
            @Valid @RequestBody PlanifierEntretienRequest request) {
        return ResponseEntity.ok(entretienService.modifierEntretien(id, request, recruteurId));
    }

    // ============================================================
    // CHANGER STATUT
    // ============================================================
    @PatchMapping("/{id}/statut")
    public ResponseEntity<EntretienDTO> changerStatutEntretien(
            @PathVariable UUID id,
            @RequestHeader("X-User-Id") UUID utilisateurId,
            @Valid @RequestBody ChangerStatutEntretienRequest request) {
        return ResponseEntity.ok(entretienService.changerStatutEntretien(id, request, utilisateurId));
    }

    // ============================================================
    // ANNULER
    // ============================================================
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> annulerEntretien(
            @PathVariable UUID id,
            @RequestHeader("X-User-Id") UUID recruteurId) {
        entretienService.annulerEntretien(id, recruteurId);
        return ResponseEntity.noContent().build();
    }
}