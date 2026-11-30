package com.talentai.offer.controller;

import com.talentai.offer.dto.VueOffreStatistiqueDTO;
import com.talentai.offer.dto.request.OffreRequest;
import com.talentai.offer.dto.*;
import com.talentai.offer.dto.response.OffreResponse;
import com.talentai.offer.dto.response.OffreVersionResponse;
import com.talentai.offer.entity.enums.StatutOffre;
import com.talentai.offer.service.OffreService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/offer/offres")
@RequiredArgsConstructor
@Slf4j
public class OffreController {

    private final OffreService offreService;

    @PostMapping
    public ResponseEntity<OffreResponse> createOffre(@Valid @RequestBody OffreRequest request) {
        return new ResponseEntity<>(offreService.createOffre(request), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<OffreResponse>> getAllOrSearchOffres(
            @RequestParam(required = false) String titre,
            @RequestParam(required = false) UUID villeId,
            @RequestParam(required = false) UUID secteurId,
            @RequestParam(required = false) UUID competenceId,
            @RequestParam(required = false) UUID entrepriseId,
            @RequestParam(required = false) StatutOffre statut
    ) {
        if (titre != null || villeId != null || secteurId != null ||
                competenceId != null || entrepriseId != null || statut != null) {
            return ResponseEntity.ok(offreService.searchOffres(titre, villeId, secteurId, competenceId, entrepriseId, statut));
        }
        return ResponseEntity.ok(offreService.getAllOffres());
    }

    @GetMapping("/{id}")
    public ResponseEntity<OffreResponse> getOffreById(
            @PathVariable UUID id,
            @RequestParam(required = false) UUID utilisateurId,
            @RequestParam(required = false) String role) {  // ✅ AJOUTER LE PARAMÈTRE ROLE
        
        OffreResponse offre;
        
        // ✅ Seulement les CANDIDATS incrémentent les vues
        if (utilisateurId != null && "CANDIDAT".equals(role)) {
            offre = offreService.consulterOffre(id, utilisateurId);
            log.info("👁️ Vue enregistrée pour le candidat {}", utilisateurId);
        } else {
            offre = offreService.getOffreById(id);
            if (utilisateurId != null) {
                log.debug("ℹ️ Consultation sans tracking pour role: {}", role);
            }
        }
        
        return ResponseEntity.ok(offre);
    }

    @GetMapping("/actives")
    public ResponseEntity<List<OffreResponse>> getOffresActives() {
        return ResponseEntity.ok(offreService.getOffresActives());
    }

    @PutMapping("/{id}")
    public ResponseEntity<OffreResponse> updateOffre(@PathVariable UUID id,
                                                     @Valid @RequestBody OffreRequest request) {
        return ResponseEntity.ok(offreService.updateOffre(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOffre(@PathVariable UUID id) {
        offreService.deleteOffre(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/activer")
    public ResponseEntity<OffreResponse> activerOffre(@PathVariable UUID id) {
        return ResponseEntity.ok(offreService.activerOffre(id));
    }

    @PutMapping("/{id}/suspendre")
    public ResponseEntity<OffreResponse> suspendreOffre(@PathVariable UUID id) {
        return ResponseEntity.ok(offreService.suspendreOffre(id));
    }

    @PutMapping("/{id}/expirer")
    public ResponseEntity<OffreResponse> expirerOffre(@PathVariable UUID id) {
        return ResponseEntity.ok(offreService.expirerOffre(id));
    }

    @GetMapping("/statut/{statut}")
    public ResponseEntity<List<OffreResponse>> getOffresByStatut(@PathVariable StatutOffre statut) {
        return ResponseEntity.ok(offreService.getOffresByStatut(statut));
    }

    @GetMapping("/{id}/versions")
    public ResponseEntity<List<OffreVersionResponse>> getVersions(@PathVariable UUID id) {
        return ResponseEntity.ok(offreService.getVersions(id));
    }

    // ✅ NOUVEAU ENDPOINT
    @GetMapping("/recruteur/{recruteurId}/vues-statistiques")
    public ResponseEntity<List<VueOffreStatistiqueDTO>> getVuesStatistiques(
            @PathVariable UUID recruteurId) {
        log.info("📊 Récupération des statistiques de vues pour le recruteur: {}", recruteurId);
        return ResponseEntity.ok(offreService.getVuesStatistiquesByRecruteur(recruteurId));
    }

@GetMapping("/{offreId}/visiteurs")
public ResponseEntity<List<VisiteurDTO>> getVisiteursByOffre(@PathVariable UUID offreId) {
    log.info("👥 Récupération des visiteurs pour l'offre: {}", offreId);
    return ResponseEntity.ok(offreService.getVisiteursByOffre(offreId));
}
}