package com.talentai.identity.controller;

import com.talentai.identity.dto.CertificationDTO;
import com.talentai.identity.entity.Certification;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.service.CertificationService;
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
@RequestMapping("/api/v1/users/me/certifications")
@RequiredArgsConstructor
@Slf4j
public class CertificationController {

    private final CertificationService certificationService;

    @GetMapping
    public ResponseEntity<List<CertificationDTO>> getMyCertifications() {
        UUID userId = getCurrentUserId();
        return ResponseEntity.ok(certificationService.getCertificationsByUtilisateur(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CertificationDTO> getCertificationById(@PathVariable UUID id) {
        return ResponseEntity.ok(certificationService.getCertificationById(id));
    }

    @PostMapping
    public ResponseEntity<CertificationDTO> creerCertification(@Valid @RequestBody Certification certification) {
        UUID userId = getCurrentUserId();
        CertificationDTO created = certificationService.creerCertification(userId, certification);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CertificationDTO> modifierCertification(@PathVariable UUID id, @Valid @RequestBody Certification certification) {
        return ResponseEntity.ok(certificationService.modifierCertification(id, certification));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerCertification(@PathVariable UUID id) {
        certificationService.supprimerCertification(id);
        return ResponseEntity.noContent().build();
    }

    private UUID getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Utilisateur user = (Utilisateur) auth.getPrincipal();
        return user.getId();
    }
}