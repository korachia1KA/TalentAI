package com.talentai.identity.controller;

import com.talentai.identity.dto.ExperienceDTO;
import com.talentai.identity.entity.Experience;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.service.ExperienceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/users/me/experiences")
@RequiredArgsConstructor
@Slf4j
public class ExperienceController {

    private final ExperienceService experienceService;

    @GetMapping
    public ResponseEntity<List<ExperienceDTO>> getMyExperiences() {
        UUID userId = getCurrentUserId();
        return ResponseEntity.ok(experienceService.getExperiencesByUtilisateur(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ExperienceDTO> getExperienceById(@PathVariable UUID id) {
        return ResponseEntity.ok(experienceService.getExperienceById(id));
    }

    @PostMapping
    public ResponseEntity<ExperienceDTO> creerExperience(@Valid @RequestBody Experience experience) {
        UUID userId = getCurrentUserId();
        ExperienceDTO created = experienceService.creerExperience(userId, experience);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ExperienceDTO> modifierExperience(@PathVariable UUID id, @Valid @RequestBody Experience experience) {
        return ResponseEntity.ok(experienceService.modifierExperience(id, experience));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerExperience(@PathVariable UUID id) {
        experienceService.supprimerExperience(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/reorder")
    public ResponseEntity<Void> reordonnerExperiences(@RequestBody List<UUID> ids) {
        UUID userId = getCurrentUserId();
        experienceService.reordonnerExperiences(userId, ids);
        return ResponseEntity.ok().build();
    }

    private UUID getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();
        return user.getId();
    }
}