package com.talentai.notificationservice.controller;

import com.talentai.notificationservice.dto.TemplateEmailCreateDTO;
import com.talentai.notificationservice.dto.TemplateEmailDTO;
import com.talentai.notificationservice.entity.TypeNotification;
import com.talentai.notificationservice.service.TemplateEmailService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/templates")
@RequiredArgsConstructor
@Slf4j
public class TemplateEmailController {   // ← Nom de classe correspondant au fichier

    private final TemplateEmailService templateEmailService;

    @GetMapping
    public ResponseEntity<List<TemplateEmailDTO>> listerTous() {
        log.info("Récupération de tous les templates");
        return ResponseEntity.ok(templateEmailService.lister());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TemplateEmailDTO> getTemplate(@PathVariable UUID id) {
        log.info("Récupération du template avec id: {}", id);
        return ResponseEntity.ok(templateEmailService.getTemplate(id));
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<TemplateEmailDTO> getTemplateByType(@PathVariable TypeNotification type) {
        log.info("Récupération du template pour le type: {}", type);
        return ResponseEntity.ok(templateEmailService.getTemplateByType(type));
    }

    @PostMapping
    public ResponseEntity<TemplateEmailDTO> creer(@Valid @RequestBody TemplateEmailCreateDTO dto) {
        log.info("Création d'un nouveau template pour le type: {}", dto.getType());
        return ResponseEntity.status(HttpStatus.CREATED).body(templateEmailService.creer(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TemplateEmailDTO> modifier(
            @PathVariable UUID id,
            @Valid @RequestBody TemplateEmailCreateDTO dto) {
        log.info("Modification du template {} pour le type: {}", id, dto.getType());
        return ResponseEntity.ok(templateEmailService.modifier(id, dto));
    }

    @PatchMapping("/{id}/actif")
    public ResponseEntity<TemplateEmailDTO> toggleActif(@PathVariable UUID id) {
        log.info("Toggle actif/inactif pour le template: {}", id);
        return ResponseEntity.ok(templateEmailService.toggleActif(id));
    }

    @PostMapping("/preview")
    public ResponseEntity<String> previewTemplate(@RequestBody Map<String, Object> payload) {
        String htmlContent = (String) payload.get("htmlContent");
        Map<String, Object> contexte = (Map<String, Object>) payload.getOrDefault("contexte", Map.of());
        log.info("Génération de l'aperçu du template");
        return ResponseEntity.ok(templateEmailService.renderPreview(htmlContent, contexte));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable UUID id) {
        log.info("Suppression du template: {}", id);
        templateEmailService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}