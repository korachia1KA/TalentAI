package com.talentai.offer.controller;

import com.talentai.offer.dto.request.OffreFavoriteRequest;
import com.talentai.offer.dto.response.OffreFavoriteResponse;
import com.talentai.offer.service.OffreFavoriteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/offer/favoris")
@RequiredArgsConstructor
public class OffreFavoriteController {

    private final OffreFavoriteService favoriteService;

    @PostMapping
    public ResponseEntity<OffreFavoriteResponse> ajouterFavori(@Valid @RequestBody OffreFavoriteRequest request) {
        return new ResponseEntity<>(favoriteService.ajouterFavori(request), HttpStatus.CREATED);
    }

    @GetMapping("/candidat/{candidatId}")
    public ResponseEntity<List<OffreFavoriteResponse>> getFavorisByCandidat(@PathVariable UUID candidatId) {
        return ResponseEntity.ok(favoriteService.getFavorisByCandidat(candidatId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OffreFavoriteResponse> getFavoriById(@PathVariable UUID id) {
        return ResponseEntity.ok(favoriteService.getFavoriById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<OffreFavoriteResponse> modifierFavori(
            @PathVariable UUID id,
            @Valid @RequestBody OffreFavoriteRequest request) {
        return ResponseEntity.ok(favoriteService.modifierFavori(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerFavori(@PathVariable UUID id) {
        favoriteService.supprimerFavori(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/candidat/{candidatId}/offre/{offreId}")
    public ResponseEntity<Void> supprimerFavori(
            @PathVariable UUID candidatId,
            @PathVariable UUID offreId) {
        favoriteService.supprimerFavori(candidatId, offreId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/check")
    public ResponseEntity<Boolean> estFavori(
            @RequestParam UUID candidatId,
            @RequestParam UUID offreId) {
        return ResponseEntity.ok(favoriteService.estFavori(candidatId, offreId));
    }
}