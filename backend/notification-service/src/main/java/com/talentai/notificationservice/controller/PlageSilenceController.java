package com.talentai.notificationservice.controller;

import com.talentai.notificationservice.dto.PlageSilenceDTO;
import com.talentai.notificationservice.service.PlageSilenceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/plages-silence")
@RequiredArgsConstructor
@Slf4j
public class PlageSilenceController {

    private final PlageSilenceService plageSilenceService;

    @GetMapping
    public ResponseEntity<List<PlageSilenceDTO>> lister(
            @RequestHeader(value = "X-User-Id", required = false) UUID utilisateurId) {
        if (utilisateurId == null) {
            log.warn("X-User-Id header manquant");
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(plageSilenceService.lister(utilisateurId));
    }

    @PostMapping
    public ResponseEntity<PlageSilenceDTO> creer(
            @RequestHeader(value = "X-User-Id", required = false) UUID utilisateurId,
            @Valid @RequestBody PlageSilenceDTO dto) {
        
        if (utilisateurId == null) {
            log.warn("X-User-Id header manquant");
            return ResponseEntity.badRequest().build();
        }
        
        log.info("📝 Création d'une plage de silence pour l'utilisateur {}: {} - {}", 
                utilisateurId, dto.getHeureDebut(), dto.getHeureFin());
        
        PlageSilenceDTO created = plageSilenceService.creer(utilisateurId, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable UUID id) {
        log.info("🗑️ Suppression de la plage de silence: {}", id);
        plageSilenceService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}