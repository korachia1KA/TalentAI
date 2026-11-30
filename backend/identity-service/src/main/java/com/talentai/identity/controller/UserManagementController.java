package com.talentai.identity.controller;

import com.talentai.identity.dto.*;
import com.talentai.identity.entity.enums.Role;
import com.talentai.identity.entity.enums.StatutCompte;
import com.talentai.identity.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/users")
@RequiredArgsConstructor
@Slf4j
public class UserManagementController {

    private final UserManagementService userManagementService;
    private final ExperienceService experienceService;
    private final FormationService formationService;
    private final CertificationService certificationService;
    private final LangueService langueService;
    private final ProjetService projetService;

    // ============================================================
    // GESTION DES UTILISATEURS
    // ============================================================

    @GetMapping
    public ResponseEntity<UserListResponse> getUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String statut,
            @RequestParam(required = false) Boolean estActif,
            @RequestParam(required = false) String entrepriseNom,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "20") Integer size,
            @RequestParam(defaultValue = "dateInscription") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDirection) {

        log.info("📋 Récupération des utilisateurs avec filtres");

        UserFilterDTO filter = UserFilterDTO.builder()
                .search(search)
                .role(role != null ? Role.valueOf(role) : null)
                .statut(statut != null ? StatutCompte.valueOf(statut) : null)
                .estActif(estActif)
                .entrepriseNom(entrepriseNom)
                .page(page)
                .size(size)
                .sortBy(sortBy)
                .sortDirection(sortDirection)
                .build();

        return ResponseEntity.ok(userManagementService.getUsers(filter));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> getUserById(@PathVariable UUID id) {
        log.info("🔍 Récupération de l'utilisateur par ID: {}", id);
        return ResponseEntity.ok(userManagementService.getUserById(id));
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<UserDTO> getUserByEmail(@PathVariable String email) {
        log.info("🔍 Récupération de l'utilisateur par email: {}", email);
        return ResponseEntity.ok(userManagementService.getUserByEmail(email));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserDTO> updateUser(
            @PathVariable UUID id,
            @Valid @RequestBody UserUpdateRequest request) {
        log.info("✏️ Mise à jour de l'utilisateur: {}", id);
        return ResponseEntity.ok(userManagementService.updateUser(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable UUID id) {
        log.info("🗑️ Suppression de l'utilisateur: {}", id);
        userManagementService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
    @GetMapping("/internal/admins")
    public ResponseEntity<List<UserDTO>> getAdministrateursInternes() {
        log.info("📋 Récupération des administrateurs (appel interne)");

        UserFilterDTO filter = UserFilterDTO.builder()
                .role(Role.ADMINISTRATEUR)
                .estActif(true)
                .size(100)
                .build();

        UserListResponse response = userManagementService.getUsers(filter);
        return ResponseEntity.ok(response.getUsers());
    }
    @PatchMapping("/{id}/activate")
    public ResponseEntity<UserDTO> activateUser(@PathVariable UUID id) {
        log.info("🟢 Activation de l'utilisateur: {}", id);
        userManagementService.activateUser(id);
        return ResponseEntity.ok(userManagementService.getUserById(id));
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<UserDTO> deactivateUser(@PathVariable UUID id) {
        log.info("🔴 Désactivation de l'utilisateur: {}", id);
        userManagementService.deactivateUser(id);
        return ResponseEntity.ok(userManagementService.getUserById(id));
    }

    @PatchMapping("/{id}/role")
    public ResponseEntity<?> changeUserRole(
            @PathVariable UUID id,
            @RequestParam String role) {
        log.info("🔄 Changement de rôle de l'utilisateur {} vers {}", id, role);
        try {
            UserDTO updated = userManagementService.changeUserRole(id, role);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        log.info("📊 Récupération des statistiques utilisateurs");

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userManagementService.getTotalUsers());
        stats.put("activeUsers", userManagementService.getActiveUsers());
        stats.put("candidats", userManagementService.getUsersByRole("CANDIDAT"));
        stats.put("recruteurs", userManagementService.getUsersByRole("RECRUTEUR"));
        stats.put("administrateurs", userManagementService.getUsersByRole("ADMINISTRATEUR"));

        return ResponseEntity.ok(stats);
    }

    // ============================================================
    // EXPÉRIENCES - ADMIN
    // ============================================================

    @GetMapping("/{userId}/experiences")
    public ResponseEntity<List<ExperienceDTO>> getExperiencesByUserId(@PathVariable UUID userId) {
        log.info("📋 Récupération des expériences pour l'utilisateur: {}", userId);
        try {
            List<ExperienceDTO> experiences = experienceService.getExperiencesByUtilisateur(userId);
            return ResponseEntity.ok(experiences != null ? experiences : List.of());
        } catch (Exception e) {
            log.warn("⚠️ Aucune expérience trouvée pour l'utilisateur {}: {}", userId, e.getMessage());
            return ResponseEntity.ok(List.of());
        }
    }

    // ============================================================
    // FORMATIONS - ADMIN
    // ============================================================

    @GetMapping("/{userId}/formations")
    public ResponseEntity<List<FormationDTO>> getFormationsByUserId(@PathVariable UUID userId) {
        log.info("📋 Récupération des formations pour l'utilisateur: {}", userId);
        try {
            List<FormationDTO> formations = formationService.getFormationsByUtilisateur(userId);
            return ResponseEntity.ok(formations != null ? formations : List.of());
        } catch (Exception e) {
            log.warn("⚠️ Aucune formation trouvée pour l'utilisateur {}: {}", userId, e.getMessage());
            return ResponseEntity.ok(List.of());
        }
    }

    // ============================================================
    // CERTIFICATIONS - ADMIN
    // ============================================================

    @GetMapping("/{userId}/certifications")
    public ResponseEntity<List<CertificationDTO>> getCertificationsByUserId(@PathVariable UUID userId) {
        log.info("📋 Récupération des certifications pour l'utilisateur: {}", userId);
        try {
            List<CertificationDTO> certifications = certificationService.getCertificationsByUtilisateur(userId);
            return ResponseEntity.ok(certifications != null ? certifications : List.of());
        } catch (Exception e) {
            log.warn("⚠️ Aucune certification trouvée pour l'utilisateur {}: {}", userId, e.getMessage());
            return ResponseEntity.ok(List.of());
        }
    }

    // ============================================================
    // LANGUES - ADMIN
    // ============================================================

    @GetMapping("/{userId}/langues")
    public ResponseEntity<List<LangueDTO>> getLanguesByUserId(@PathVariable UUID userId) {
        log.info("📋 Récupération des langues pour l'utilisateur: {}", userId);
        try {
            List<LangueDTO> langues = langueService.getLanguesByUtilisateur(userId);
            return ResponseEntity.ok(langues != null ? langues : List.of());
        } catch (Exception e) {
            log.warn("⚠️ Aucune langue trouvée pour l'utilisateur {}: {}", userId, e.getMessage());
            return ResponseEntity.ok(List.of());
        }
    }

    // ============================================================
    // PROJETS - ADMIN
    // ============================================================

    @GetMapping("/{userId}/projets")
    public ResponseEntity<List<ProjetDTO>> getProjetsByUserId(@PathVariable UUID userId) {
        log.info("📋 Récupération des projets pour l'utilisateur: {}", userId);
        try {
            List<ProjetDTO> projets = projetService.getProjetsByUtilisateur(userId);
            return ResponseEntity.ok(projets != null ? projets : List.of());
        } catch (Exception e) {
            log.warn("⚠️ Aucun projet trouvé pour l'utilisateur {}: {}", userId, e.getMessage());
            return ResponseEntity.ok(List.of());
        }
    }
}