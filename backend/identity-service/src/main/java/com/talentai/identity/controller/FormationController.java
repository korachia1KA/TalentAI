package com.talentai.identity.controller;

import com.talentai.identity.dto.FormationDTO;
import com.talentai.identity.entity.Formation;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.service.FormationService;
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
@RequestMapping("/api/v1/users/me/formations")
@RequiredArgsConstructor
@Slf4j
public class FormationController {

    private final FormationService formationService;

    @GetMapping
    public ResponseEntity<List<FormationDTO>> getMyFormations() {
        UUID userId = getCurrentUserId();
        return ResponseEntity.ok(formationService.getFormationsByUtilisateur(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FormationDTO> getFormationById(@PathVariable UUID id) {
        return ResponseEntity.ok(formationService.getFormationById(id));
    }

    @PostMapping
    public ResponseEntity<FormationDTO> creerFormation(@Valid @RequestBody Formation formation) {
        UUID userId = getCurrentUserId();
        FormationDTO created = formationService.creerFormation(userId, formation);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<FormationDTO> modifierFormation(@PathVariable UUID id, @Valid @RequestBody Formation formation) {
        return ResponseEntity.ok(formationService.modifierFormation(id, formation));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerFormation(@PathVariable UUID id) {
        formationService.supprimerFormation(id);
        return ResponseEntity.noContent().build();
    }

    private UUID getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();
        return user.getId();
    }
}