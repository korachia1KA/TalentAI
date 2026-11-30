package com.talentai.identity.controller;

import com.talentai.identity.dto.ProjetDTO;
import com.talentai.identity.entity.Projet;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.service.ProjetService;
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
@RequestMapping("/api/v1/users/me/projets")
@RequiredArgsConstructor
@Slf4j
public class ProjetController {

    private final ProjetService projetService;

    @GetMapping
    public ResponseEntity<List<ProjetDTO>> getMyProjets() {
        UUID userId = getCurrentUserId();
        return ResponseEntity.ok(projetService.getProjetsByUtilisateur(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjetDTO> getProjetById(@PathVariable UUID id) {
        return ResponseEntity.ok(projetService.getProjetById(id));
    }

    @PostMapping
    public ResponseEntity<ProjetDTO> creerProjet(@Valid @RequestBody Projet projet) {
        UUID userId = getCurrentUserId();
        ProjetDTO created = projetService.creerProjet(userId, projet);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjetDTO> modifierProjet(@PathVariable UUID id, @Valid @RequestBody Projet projet) {
        return ResponseEntity.ok(projetService.modifierProjet(id, projet));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerProjet(@PathVariable UUID id) {
        projetService.supprimerProjet(id);
        return ResponseEntity.noContent().build();
    }

    private UUID getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();
        return user.getId();
    }
}