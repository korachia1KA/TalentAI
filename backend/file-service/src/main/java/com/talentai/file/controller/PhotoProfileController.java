package com.talentai.file.controller;

import com.talentai.file.dto.FichierResponseDTO;
import com.talentai.file.enums.TypeFichier;
import com.talentai.file.service.FichierService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/photos")
@RequiredArgsConstructor
@Slf4j
public class PhotoProfileController {

    private final FichierService fichierService;

    /**
     * Upload une photo de profil
     */
    @PostMapping("/profil")
    public ResponseEntity<FichierResponseDTO> uploadPhotoProfil(
            @RequestParam("file") MultipartFile file,
            @RequestParam("proprietaireId") UUID proprietaireId) {
        
        log.info("📸 Upload photo de profil pour: {}", proprietaireId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(fichierService.uploaderPhotoProfil(file, proprietaireId));
    }

    /**
     * Upload une photo de couverture
     */
    @PostMapping("/couverture")
    public ResponseEntity<FichierResponseDTO> uploadPhotoCouverture(
            @RequestParam("file") MultipartFile file,
            @RequestParam("proprietaireId") UUID proprietaireId) {
        
        log.info("📸 Upload photo de couverture pour: {}", proprietaireId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(fichierService.uploaderPhotoCouverture(file, proprietaireId));
    }

    /**
     * Récupérer la photo de profil d'un utilisateur
     */
    @GetMapping("/profil/{proprietaireId}")
    public ResponseEntity<List<FichierResponseDTO>> getPhotoProfil(@PathVariable UUID proprietaireId) {
        List<FichierResponseDTO> photos = fichierService.listerParProprietaireEtType(
            proprietaireId, TypeFichier.PHOTO_PROFIL
        );
        return ResponseEntity.ok(photos);
    }

    /**
     * Récupérer la photo de couverture d'un utilisateur
     */
    @GetMapping("/couverture/{proprietaireId}")
    public ResponseEntity<List<FichierResponseDTO>> getPhotoCouverture(@PathVariable UUID proprietaireId) {
        List<FichierResponseDTO> photos = fichierService.listerParProprietaireEtType(
            proprietaireId, TypeFichier.PHOTO_COUVERTURE
        );
        return ResponseEntity.ok(photos);
    }

    /**
     * Supprimer la photo de profil
     */
    @DeleteMapping("/profil/{proprietaireId}")
    public ResponseEntity<Void> deletePhotoProfil(@PathVariable UUID proprietaireId) {
        log.info("🗑️ Suppression photo de profil pour: {}", proprietaireId);
        fichierService.supprimerParProprietaire(proprietaireId, TypeFichier.PHOTO_PROFIL);
        return ResponseEntity.noContent().build();
    }

    /**
     * Supprimer la photo de couverture
     */
    @DeleteMapping("/couverture/{proprietaireId}")
    public ResponseEntity<Void> deletePhotoCouverture(@PathVariable UUID proprietaireId) {
        log.info("🗑️ Suppression photo de couverture pour: {}", proprietaireId);
        fichierService.supprimerParProprietaire(proprietaireId, TypeFichier.PHOTO_COUVERTURE);
        return ResponseEntity.noContent().build();
    }
}