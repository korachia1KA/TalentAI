package com.talentai.offer.controller;

import com.talentai.offer.dto.request.SecteurActiviteRequest;
import com.talentai.offer.dto.response.SecteurActiviteResponse;
import com.talentai.offer.service.SecteurActiviteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/offer/secteurs")
@RequiredArgsConstructor
public class SecteurActiviteController {

    private final SecteurActiviteService secteurActiviteService;

    @PostMapping
    public ResponseEntity<SecteurActiviteResponse> createSecteurActivite(
            @Valid @RequestBody SecteurActiviteRequest request) {

        SecteurActiviteResponse response =
                secteurActiviteService.createSecteurActivite(request);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<SecteurActiviteResponse>> getAllSecteursActivite() {

        return ResponseEntity.ok(
                secteurActiviteService.getAllSecteursActivite()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<SecteurActiviteResponse> getSecteurActiviteById(
            @PathVariable UUID id) {

        return ResponseEntity.ok(
                secteurActiviteService.getSecteurActiviteById(id)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<SecteurActiviteResponse> updateSecteurActivite(
            @PathVariable UUID id,
            @Valid @RequestBody SecteurActiviteRequest request) {

        return ResponseEntity.ok(
                secteurActiviteService.updateSecteurActivite(id, request)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSecteurActivite(
            @PathVariable UUID id) {

        secteurActiviteService.deleteSecteurActivite(id);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public ResponseEntity<List<SecteurActiviteResponse>> searchSecteur(
            @RequestParam String nom) {

        return ResponseEntity.ok(
                secteurActiviteService.searchByNom(nom)
        );
    }

    @PostMapping("/proposer")
    public ResponseEntity<SecteurActiviteResponse> proposerSecteur(
            @Valid @RequestBody SecteurActiviteRequest request) {
        return new ResponseEntity<>(
                secteurActiviteService.proposerSecteur(request),
                HttpStatus.CREATED
        );
    }

    @GetMapping("/attente")
    public ResponseEntity<List<SecteurActiviteResponse>> getSecteursEnAttente() {
        return ResponseEntity.ok(secteurActiviteService.getSecteursEnAttente());
    }

    @PutMapping("/{id}/valider")
    public ResponseEntity<Void> validerSecteur(@PathVariable UUID id) {
        secteurActiviteService.validerSecteur(id);
        return ResponseEntity.ok().build();
    }
}