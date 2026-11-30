package com.talentai.identity.controller;

import com.talentai.identity.dto.LangueDTO;
import com.talentai.identity.entity.Langue;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.service.LangueService;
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
@RequestMapping("/api/v1/users/me/langues")
@RequiredArgsConstructor
@Slf4j
public class LangueController {

    private final LangueService langueService;

    @GetMapping
    public ResponseEntity<List<LangueDTO>> getMyLangues() {
        UUID userId = getCurrentUserId();
        return ResponseEntity.ok(langueService.getLanguesByUtilisateur(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<LangueDTO> getLangueById(@PathVariable UUID id) {
        return ResponseEntity.ok(langueService.getLangueById(id));
    }

    @PostMapping
    public ResponseEntity<LangueDTO> creerLangue(@Valid @RequestBody Langue langue) {
        UUID userId = getCurrentUserId();
        LangueDTO created = langueService.creerLangue(userId, langue);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<LangueDTO> modifierLangue(@PathVariable UUID id, @Valid @RequestBody Langue langue) {
        return ResponseEntity.ok(langueService.modifierLangue(id, langue));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerLangue(@PathVariable UUID id) {
        langueService.supprimerLangue(id);
        return ResponseEntity.noContent().build();
    }

    private UUID getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();
        return user.getId();
    }
}