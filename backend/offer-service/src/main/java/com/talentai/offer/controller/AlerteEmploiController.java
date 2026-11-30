package com.talentai.offer.controller;

import com.talentai.offer.dto.request.AlerteEmploiRequest;
import com.talentai.offer.dto.response.AlerteEmploiResponse;
import com.talentai.offer.entity.enums.TypeContrat;
import com.talentai.offer.service.AlerteEmploiService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/offer/alertes")
@RequiredArgsConstructor
public class AlerteEmploiController {

    private final AlerteEmploiService alerteService;

    @PostMapping
    public ResponseEntity<AlerteEmploiResponse> createAlerte(@Valid @RequestBody AlerteEmploiRequest request) {
        return new ResponseEntity<>(alerteService.createAlerte(request), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<AlerteEmploiResponse>> getAllAlertes() {
        return ResponseEntity.ok(alerteService.getAllAlertes());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AlerteEmploiResponse> getAlerteById(@PathVariable UUID id) {
        return ResponseEntity.ok(alerteService.getAlerteById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AlerteEmploiResponse> updateAlerte(
            @PathVariable UUID id,
            @Valid @RequestBody AlerteEmploiRequest request) {
        return ResponseEntity.ok(alerteService.updateAlerte(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAlerte(@PathVariable UUID id) {
        alerteService.deleteAlerte(id);
        return ResponseEntity.noContent().build();
    }

    // Récupérer les alertes d'un candidat
    @GetMapping("/candidat/{candidatId}")
    public ResponseEntity<List<AlerteEmploiResponse>> getAlertesByCandidat(@PathVariable UUID candidatId) {
        return ResponseEntity.ok(alerteService.getAlertesByCandidat(candidatId));
    }

    // Activer/désactiver
    @PutMapping("/{id}/activer")
    public ResponseEntity<AlerteEmploiResponse> activerAlerte(@PathVariable UUID id) {
        return ResponseEntity.ok(alerteService.activerAlerte(id));
    }

    @PutMapping("/{id}/desactiver")
    public ResponseEntity<AlerteEmploiResponse> desactiverAlerte(@PathVariable UUID id) {
        return ResponseEntity.ok(alerteService.desactiverAlerte(id));
    }

    // Recherche avancée (exemple: /api/alertes/search?candidatId=...&villeId=...&secteurId=...&typeContrat=...)
    @GetMapping("/search")
    public ResponseEntity<List<AlerteEmploiResponse>> searchAlertes(
            @RequestParam(required = false) UUID candidatId,
            @RequestParam(required = false) UUID villeId,
            @RequestParam(required = false) UUID secteurId,
            @RequestParam(required = false) TypeContrat typeContrat) {
        return ResponseEntity.ok(alerteService.searchAlertes(candidatId, villeId, secteurId, typeContrat));
    }
}