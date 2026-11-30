package com.talentai.offer.controller;


import com.talentai.offer.dto.request.VilleRequest;
import com.talentai.offer.dto.response.VilleResponse;
import com.talentai.offer.service.VilleService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;



@RestController
@RequestMapping("/api/v1/offer/villes")
@RequiredArgsConstructor
public class VilleController {


    private final VilleService villeService;



    @PostMapping
    public ResponseEntity<VilleResponse> createVille(
            @Valid @RequestBody VilleRequest request){


        return new ResponseEntity<>(
                villeService.createVille(request),
                HttpStatus.CREATED
        );
    }



    @GetMapping
    public ResponseEntity<List<VilleResponse>> getAllVilles(){


        return ResponseEntity.ok(
                villeService.getAllVilles()
        );
    }



    @GetMapping("/{id}")
    public ResponseEntity<VilleResponse> getVilleById(
            @PathVariable UUID id){


        return ResponseEntity.ok(
                villeService.getVilleById(id)
        );
    }



    @PutMapping("/{id}")
    public ResponseEntity<VilleResponse> updateVille(
            @PathVariable UUID id,
            @Valid @RequestBody VilleRequest request){


        return ResponseEntity.ok(
                villeService.updateVille(id, request)
        );
    }



    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVille(
            @PathVariable UUID id){


        villeService.deleteVille(id);

        return ResponseEntity.noContent().build();
    }



    @GetMapping("/search")
    public ResponseEntity<List<VilleResponse>> searchVille(
            @RequestParam String nom){


        return ResponseEntity.ok(
                villeService.searchByNom(nom)
        );
    }

    @PostMapping("/proposer")
    public ResponseEntity<VilleResponse> proposerVille(@Valid @RequestBody VilleRequest request) {
        return new ResponseEntity<>(villeService.proposerVille(request), HttpStatus.CREATED);
    }

    @GetMapping("/attente")
    public ResponseEntity<List<VilleResponse>> getVillesEnAttente() {
        return ResponseEntity.ok(villeService.getVillesEnAttente());
    }

    @PutMapping("/{id}/valider")
    public ResponseEntity<Void> validerVille(@PathVariable UUID id) {
        villeService.validerVille(id);
        return ResponseEntity.ok().build();
    }
}