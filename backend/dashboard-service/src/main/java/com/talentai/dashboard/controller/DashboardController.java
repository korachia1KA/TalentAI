package com.talentai.dashboard.controller;

import com.talentai.dashboard.dto.DashboardDTO;
import com.talentai.dashboard.entity.PeriodeRapport;
import com.talentai.dashboard.entity.RapportStatistique;
import com.talentai.dashboard.init.DashboardInitializer;
import com.talentai.dashboard.service.DashboardService;
import com.talentai.dashboard.service.DashboardStatService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
@Slf4j
public class DashboardController {

    private final DashboardService dashboardService;
    private final DashboardStatService dashboardStatService;
    private final DashboardInitializer dashboardInitializer;

    // ========== INITIALISATION ==========
    @PostMapping("/init")
    public ResponseEntity<Map<String, String>> initializeDashboard(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        
        log.info("📊 Initialisation du dashboard");
        
        String token = null;
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
        }

        if (token == null || token.isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Token requis");
            error.put("status", "error");
            return ResponseEntity.badRequest().body(error);
        }

        try {
            dashboardInitializer.initializeWithToken(token);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Dashboard initialisé avec succès");
            response.put("status", "success");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("❌ Erreur: {}", e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            error.put("status", "error");
            return ResponseEntity.internalServerError().body(error);
        }
    }

    // ========== CRUD ==========
    @GetMapping
    public List<RapportStatistique> getAllReports() {
        return dashboardService.getAllReports();
    }

    @GetMapping("/{id}")
    public RapportStatistique getReport(@PathVariable UUID id) {
        return dashboardService.getReportById(id);
    }

    @PostMapping
    public RapportStatistique createReport(@RequestBody RapportStatistique rapport) {
        return dashboardService.saveReport(rapport);
    }

    @PutMapping("/{id}")
    public RapportStatistique updateReport(@PathVariable UUID id, @RequestBody RapportStatistique report) {
        return dashboardService.updateReport(id, report);
    }

    @DeleteMapping("/{id}")
    public void deleteReport(@PathVariable UUID id) {
        dashboardService.deleteReport(id);
    }

    // ========== RAPPORTS - SAUVEGARDE DEPUIS LE DASHBOARD ==========
    @PostMapping("/rapport/sauvegarder")
    public ResponseEntity<RapportStatistique> sauvegarderRapportDepuisDashboard(
            @RequestParam PeriodeRapport periode) {
        log.info("📊 Sauvegarde du rapport depuis le dashboard Admin pour la période: {}", periode);
        
        // 1. Récupérer le dashboard Admin avec la période correspondante
        DashboardDTO dashboard = dashboardService.getAdminDashboard(periode);
        
        // 2. Sauvegarder le rapport avec les données du dashboard
        RapportStatistique rapport = dashboardStatService.sauvegarderRapportDepuisDashboard(dashboard, periode);
        
        return ResponseEntity.ok(rapport);
    }

    @PostMapping("/rapport/generer")
    public ResponseEntity<RapportStatistique> genererRapport(@RequestParam PeriodeRapport periode) {
        log.info("📊 Génération d'un rapport: {}", periode);
        return ResponseEntity.ok(dashboardStatService.genererRapport(periode));
    }

    @GetMapping("/rapports")
    public ResponseEntity<List<RapportStatistique>> getAllRapports() {
        log.info("📋 Liste de tous les rapports");
        return ResponseEntity.ok(dashboardService.getAllReports());
    }

    @GetMapping("/rapports/{id}")
    public ResponseEntity<RapportStatistique> getRapportById(@PathVariable UUID id) {
        log.info("🔍 Récupération du rapport: {}", id);
        return ResponseEntity.ok(dashboardService.getReportById(id));
    }

    // ========== 3 DASHBOARDS SPÉCIFIQUES ==========
    @GetMapping("/admin")
    public ResponseEntity<DashboardDTO> getAdminDashboard(
            @RequestParam(value = "periode", required = false) PeriodeRapport periode) {
        log.info("📊 Dashboard Admin demandé avec période: {}", periode);
        if (periode != null) {
            return ResponseEntity.ok(dashboardService.getAdminDashboard(periode));
        }
        return ResponseEntity.ok(dashboardService.getAdminDashboard());
    }

    @GetMapping("/recruteur")
    public ResponseEntity<DashboardDTO> getRecruteurDashboard(
            @RequestHeader(value = "X-User-Id", required = false) UUID recruteurId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        log.info("📊 Dashboard Recruteur demandé");
        if (recruteurId == null) {
            recruteurId = UUID.randomUUID();
        }
        String token = authHeader != null && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
        return ResponseEntity.ok(dashboardService.getRecruteurDashboard(recruteurId, token));
    }

    @GetMapping("/candidat")
    public ResponseEntity<DashboardDTO> getCandidatDashboard(
            @RequestHeader(value = "X-User-Id", required = false) UUID candidatId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        log.info("📊 Dashboard Candidat demandé");
        if (candidatId == null) {
            candidatId = UUID.randomUUID();
        }
        String token = authHeader != null && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
        return ResponseEntity.ok(dashboardService.getCandidatDashboard(candidatId, token));
    }
}