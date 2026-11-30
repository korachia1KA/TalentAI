package com.talentai.file.controller;

import com.talentai.file.dto.FichierResponseDTO;
import com.talentai.file.enums.TypeFichier;
import com.talentai.file.entity.Fichier;
import com.talentai.file.repository.FichierRepository;
import com.talentai.file.service.FichierService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/fichiers")
@Slf4j
@RequiredArgsConstructor
public class FichierController {

    private final FichierService fichierService;
    private final FichierRepository fichierRepository;

    @PostMapping
    public ResponseEntity<FichierResponseDTO> uploader(
            @RequestParam("file") MultipartFile file,
            @RequestParam("typeFichier") TypeFichier typeFichier,
            @RequestParam("proprietaireId") UUID proprietaireId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(fichierService.stocker(file, typeFichier, proprietaireId));
    }

    @PostMapping("/cv")
    public ResponseEntity<FichierResponseDTO> uploadCv(
            @RequestParam("file") MultipartFile file,
            @RequestParam("proprietaireId") UUID proprietaireId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(fichierService.stocker(file, TypeFichier.CV, proprietaireId));
    }

    @PostMapping("/lettre")
    public ResponseEntity<FichierResponseDTO> uploadLettre(
            @RequestParam("file") MultipartFile file,
            @RequestParam("proprietaireId") UUID proprietaireId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(fichierService.stocker(file, TypeFichier.LETTRE_MOTIVATION, proprietaireId));
    }

    @PostMapping("/photo-profil")
    public ResponseEntity<FichierResponseDTO> uploadPhotoProfil(
            @RequestParam("file") MultipartFile file,
            @RequestParam("proprietaireId") UUID proprietaireId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(fichierService.uploaderPhotoProfil(file, proprietaireId));
    }

    @PostMapping("/photo-couverture")
    public ResponseEntity<FichierResponseDTO> uploadPhotoCouverture(
            @RequestParam("file") MultipartFile file,
            @RequestParam("proprietaireId") UUID proprietaireId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(fichierService.uploaderPhotoCouverture(file, proprietaireId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<byte[]> telecharger(@PathVariable UUID id) {
        FichierResponseDTO fichier = fichierService.trouverParId(id);
        byte[] contenu = fichierService.telecharger(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(fichier.typeMime()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + fichier.nomOriginal() + "\"")
                .body(contenu);
    }

    @GetMapping("/{id}/url")
    public ResponseEntity<String> getFileUrl(@PathVariable UUID id) {
        FichierResponseDTO fichier = fichierService.trouverParId(id);
        return ResponseEntity.ok(fichier.url());
    }

    @PutMapping("/{id}/principal")
    public ResponseEntity<Void> setCvPrincipal(@PathVariable String id) {
        log.info("📌 Définition du CV principal: {}", id);
        fichierService.setCvPrincipal(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/principal")
    public ResponseEntity<Void> unsetCvPrincipal(@PathVariable String id) {
        log.info("📌 Suppression du statut principal du CV: {}", id);
        fichierService.unsetCvPrincipal(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/par-defaut")
    public ResponseEntity<Void> setLettreParDefaut(@PathVariable String id) {
        log.info("📌 Définition de la lettre par défaut: {}", id);
        fichierService.setLettreParDefaut(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/par-defaut")
    public ResponseEntity<Void> unsetLettreParDefaut(@PathVariable String id) {
        log.info("📌 Suppression du statut par défaut de la lettre: {}", id);
        fichierService.unsetLettreParDefaut(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/principal")
    public ResponseEntity<FichierResponseDTO> getCvPrincipal(
            @RequestParam UUID userId) {
        log.info("📌 Récupération du CV principal pour l'utilisateur: {}", userId);
        return ResponseEntity.ok(fichierService.getCvPrincipalByUserId(userId));
    }

    @GetMapping("/par-defaut")
    public ResponseEntity<FichierResponseDTO> getLettreParDefaut(
            @RequestParam UUID userId) {
        log.info("📌 Récupération de la lettre par défaut pour l'utilisateur: {}", userId);
        return ResponseEntity.ok(fichierService.getLettreParDefautByUserId(userId));
    }

    @GetMapping("/serve/{filename}")
    public ResponseEntity<Resource> serveFile(@PathVariable String filename) {
        try {
            Optional<Fichier> fichierOpt = fichierRepository.findByNomStockage(filename);
            
            if (fichierOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            Fichier fichier = fichierOpt.get();
            Path file = Paths.get(fichier.getUrl());
            Resource resource = new FileSystemResource(file.toFile());
            
            if (!resource.exists()) {
                return ResponseEntity.notFound().build();
            }
            
            String contentType = determineContentType(filename);
            
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"")
                    .body(resource);
                    
        } catch (Exception e) {
            log.error("❌ Erreur lors du service du fichier: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping
    public ResponseEntity<List<FichierResponseDTO>> lister(
            @RequestParam("proprietaireId") UUID proprietaireId) {
        return ResponseEntity.ok(fichierService.listerParProprietaire(proprietaireId));
    }

    @GetMapping("/type")
    public ResponseEntity<List<FichierResponseDTO>> listerParType(
            @RequestParam("proprietaireId") UUID proprietaireId,
            @RequestParam("typeFichier") TypeFichier typeFichier) {
        return ResponseEntity.ok(fichierService.listerParProprietaireEtType(proprietaireId, typeFichier));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable UUID id) {
        fichierService.supprimer(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/proprietaire/{proprietaireId}/type/{typeFichier}")
    public ResponseEntity<Void> supprimerParProprietaireEtType(
            @PathVariable UUID proprietaireId,
            @PathVariable TypeFichier typeFichier) {
        fichierService.supprimerParProprietaire(proprietaireId, typeFichier);
        return ResponseEntity.noContent().build();
    }

    private String determineContentType(String filename) {
        String lower = filename.toLowerCase();
        if (lower.endsWith(".pdf")) return "application/pdf";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".doc")) return "application/msword";
        if (lower.endsWith(".docx")) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        if (lower.endsWith(".txt")) return "text/plain";
        return "application/octet-stream";
    }
}