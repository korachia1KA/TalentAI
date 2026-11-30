package com.talentai.applicationservice.controller;

import com.talentai.applicationservice.dto.*;
import com.talentai.applicationservice.service.CandidatureService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

import com.talentai.applicationservice.dto.AnalyseMLDTO;
import com.talentai.applicationservice.service.AnalyseMLService;

@RestController
@RequestMapping("/api/v1/candidatures")
@RequiredArgsConstructor
@Slf4j
public class CandidatureController {

    private final CandidatureService candidatureService;
    private final AnalyseMLService analyseMLService;

    // ✅ Récupérer toutes les candidatures (pour le dashboard)
    @PostMapping("/{candidatureId}/analyse-complete")
    public ResponseEntity<Void> sauvegarderAnalyseComplete(
            @PathVariable UUID candidatureId,
            @RequestBody AnalyseCompleteDTO analyseComplete) {

        log.info("📊 Réception de l'analyse complète pour la candidature: {}", candidatureId);
        candidatureService.sauvegarderReponseComplete(candidatureId, analyseComplete);
        return ResponseEntity.ok().build();
    }
    // src/main/java/com/talentai/applicationservice/controller/CandidatureController.java
// ✅ AJOUTER CET ENDPOINT

    /**
     * Récupère l'analyse complète d'une candidature
     */
    @GetMapping("/{candidatureId}/analyse-complete")
    public ResponseEntity<AnalyseCompleteDTO> getAnalyseComplete(
            @PathVariable UUID candidatureId) {

        log.info("📊 Récupération de l'analyse complète pour la candidature: {}", candidatureId);

        AnalyseCompleteDTO analyse = candidatureService.getAnalyseComplete(candidatureId);
        if (analyse == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(analyse);
    }
    @GetMapping
    public ResponseEntity<List<CandidatureDTO>> getAllCandidatures() {
        log.info("📋 Récupération de toutes les candidatures");
        return ResponseEntity.ok(candidatureService.getAllCandidatures());
    }

    // ✅ Récupérer les candidatures d'un candidat (pour le dashboard)
    @GetMapping("/candidat/{candidatId}")
    public ResponseEntity<List<CandidatureDTO>> getCandidaturesByCandidat(
            @PathVariable UUID candidatId) {
        log.info("📋 Récupération des candidatures du candidat: {}", candidatId);
        return ResponseEntity.ok(candidatureService.getCandidaturesByCandidatId(candidatId));
    }

    @PostMapping
    public ResponseEntity<CandidatureDTO> postuler(
            @RequestHeader("X-User-Id") UUID candidatId,
            @Valid @RequestBody CandidatureCreateDTO dto) {
        CandidatureDTO cree = candidatureService.postuler(candidatId, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(cree);
    }

    @GetMapping("/mes-candidatures")
    public ResponseEntity<List<CandidatureDTO>> mesCandidatures(
            @RequestHeader("X-User-Id") UUID candidatId) {
        return ResponseEntity.ok(candidatureService.listerParCandidat(candidatId));
    }

    @GetMapping("/offres/{offreId}")
    public ResponseEntity<List<CandidatureDTO>> listerParOffre(
            @PathVariable UUID offreId,
            @RequestHeader("X-User-Id") UUID recruteurId) {
        return ResponseEntity.ok(candidatureService.listerParOffre(offreId, recruteurId));
    }

    @GetMapping("/{candidatureId}")
    public ResponseEntity<CandidatureDetailDTO> getDetail(@PathVariable UUID candidatureId) {
        return ResponseEntity.ok(candidatureService.getDetail(candidatureId));
    }

    @PatchMapping("/{candidatureId}/statut")
    public ResponseEntity<CandidatureDTO> changerStatut(
            @PathVariable UUID candidatureId,
            @RequestHeader("X-User-Id") UUID recruteurId,
            @Valid @RequestBody ChangerStatutDTO dto) {
        return ResponseEntity.ok(candidatureService.changerStatut(candidatureId, recruteurId, dto));
    }

    @PostMapping("/{candidatureId}/notes")
    public ResponseEntity<NoteInterneDTO> ajouterNote(
            @PathVariable UUID candidatureId,
            @RequestHeader("X-User-Id") UUID recruteurId,
            @Valid @RequestBody NoteInterneCreateDTO dto) {
        NoteInterneDTO note = candidatureService.ajouterNote(candidatureId, recruteurId, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(note);
    }
    @DeleteMapping("/{candidatureId}")
    public ResponseEntity<Void> supprimerCandidature(
            @PathVariable UUID candidatureId,
            @RequestHeader("X-User-Id") UUID utilisateurId) {
        log.info("🗑️ Suppression de la candidature: {} par l'utilisateur: {}", candidatureId, utilisateurId);
        candidatureService.supprimerCandidature(candidatureId, utilisateurId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{candidatureId}/analyses-ml")
    public ResponseEntity<List<AnalyseMLDTO>> getAnalysesML(@PathVariable UUID candidatureId) {
        return ResponseEntity.ok(analyseMLService.getAnalysesDTOByCandidature(candidatureId));
    }

}