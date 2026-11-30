package com.talentai.ai.analysis.controller;

import com.talentai.ai.analysis.core.AISystemResponse;
import com.talentai.ai.analysis.service.UnifiedAnalysisService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/ai/analysis")
@RequiredArgsConstructor
@Slf4j
public class UnifiedAnalysisController {

    private final UnifiedAnalysisService analysisService;

    // ============================================================
    // ✅ ANALYSE AVEC URLS (CV + Lettre)
    // ============================================================
    @PostMapping("/analyze/urls")
    public ResponseEntity<AISystemResponse> analyzeWithUrls(
            @RequestParam UUID candidatureId,
            @RequestParam String cvUrl,
            @RequestParam(required = false) String lettreUrl,
            @RequestParam String jobDescription,
            @RequestParam(required = false) String jobTitle,
            @RequestParam(required = false) UUID recruteurId,
            @RequestParam(required = false) UUID candidatId,
            @RequestParam(required = false) String recruteurEmail,
            @RequestParam(required = false) String recruteurPrenom,
            @RequestParam(required = false) String candidatPrenom,
            @RequestParam(required = false) String candidatNom,
            @RequestParam(required = false) UUID offreId,
            @RequestParam(required = false) String offreTitre
    ) {
        log.info("🧠 Analyse avec URLs - CV: {}, Lettre: {}", cvUrl, lettreUrl);

        AISystemResponse response = analysisService.analyzeWithUrls(
                candidatureId, cvUrl, lettreUrl,
                jobDescription, jobTitle,
                recruteurId, candidatId,
                recruteurEmail, recruteurPrenom,
                candidatPrenom, candidatNom,
                offreId, offreTitre
        );

        return ResponseEntity.ok(response);
    }

    // ============================================================
    // ✅ ANALYSE AVEC FILE IDs (CV + Lettre)
    // ============================================================
    @PostMapping("/analyze/file-ids")
    public ResponseEntity<AISystemResponse> analyzeWithFileIds(
            @RequestParam UUID candidatureId,
            @RequestParam UUID cvFileId,
            @RequestParam(required = false) UUID lettreFileId,
            @RequestParam String jobDescription,
            @RequestParam(required = false) String jobTitle,
            @RequestParam(required = false) UUID recruteurId,
            @RequestParam(required = false) UUID candidatId,
            @RequestParam(required = false) String recruteurEmail,
            @RequestParam(required = false) String recruteurPrenom,
            @RequestParam(required = false) String candidatPrenom,
            @RequestParam(required = false) String candidatNom,
            @RequestParam(required = false) UUID offreId,
            @RequestParam(required = false) String offreTitre
    ) {
        log.info("🧠 Analyse avec IDs - CV: {}, Lettre: {}", cvFileId, lettreFileId);

        AISystemResponse response = analysisService.analyzeWithFileIds(
                candidatureId, cvFileId, lettreFileId,
                jobDescription, jobTitle,
                recruteurId, candidatId,
                recruteurEmail, recruteurPrenom,
                candidatPrenom, candidatNom,
                offreId, offreTitre
        );

        return ResponseEntity.ok(response);
    }

    // ============================================================
    // ✅ ANALYSE COMPLÈTE AVEC OPTIONS (RAG, MCP, Fine-Tuning)
    // ============================================================
    @PostMapping("/analyze/full")
    public ResponseEntity<AISystemResponse> analyzeFull(
            @RequestBody AnalysisRequest request,
            @RequestParam(defaultValue = "true") boolean enableRAG,
            @RequestParam(defaultValue = "true") boolean enableMCP,
            @RequestParam(defaultValue = "false") boolean enableFineTuning
    ) {
        log.info("🧠 Analyse complète - RAG: {}, MCP: {}, FineTuning: {}",
                enableRAG, enableMCP, enableFineTuning);
        log.info("📋 Request - candidatureId: {}, recruteurId: {}, offreId: {}",
                request.getCandidatureId(), request.getRecruteurId(), request.getOffreId());

        // Utiliser les URLs si présentes, sinon les File IDs
        AISystemResponse response;
        if (request.getCvUrl() != null && !request.getCvUrl().isEmpty()) {
            response = analysisService.analyzeWithUrls(
                    request.getCandidatureId(),
                    request.getCvUrl(), request.getLettreUrl(),
                    request.getJobDescription(), request.getJobTitle(),
                    request.getRecruteurId(), request.getCandidatId(),
                    request.getRecruteurEmail(), request.getRecruteurPrenom(),
                    request.getCandidatPrenom(), request.getCandidatNom(),
                    request.getOffreId(), request.getOffreTitre()
            );
        } else {
            response = analysisService.analyzeWithFileIds(
                    request.getCandidatureId(),
                    request.getCvFileId(), request.getLettreFileId(),
                    request.getJobDescription(), request.getJobTitle(),
                    request.getRecruteurId(), request.getCandidatId(),
                    request.getRecruteurEmail(), request.getRecruteurPrenom(),
                    request.getCandidatPrenom(), request.getCandidatNom(),
                    request.getOffreId(), request.getOffreTitre()
            );
        }

        return ResponseEntity.ok(response);
    }

    // ============================================================
    // ✅ HEALTH CHECK
    // ============================================================
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("AI Analysis System is running!");
    }

    // ============================================================
    // REQUEST DTO (ENRICHI)
    // ============================================================
    @lombok.Data
    public static class AnalysisRequest {
        private UUID candidatureId;
        private UUID recruteurId;
        private String recruteurEmail;
        private String recruteurPrenom;
        private UUID candidatId;
        private String candidatPrenom;
        private String candidatNom;
        private UUID offreId;
        private String offreTitre;
        private String resumeText;
        private String motivationLetter;
        private String jobDescription;
        private String companyName;
        private String jobTitle;
        private String cvUrl;
        private String lettreUrl;
        private UUID cvFileId;
        private UUID lettreFileId;
    }
}