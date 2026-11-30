// src/main/java/com/talentai/ai/controller/FineTuningController.java
package com.talentai.ai.analysis.controller;

import com.talentai.ai.analysis.service.FineTuningService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.Serializable;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/ai/fine-tuning")
@RequiredArgsConstructor
@Slf4j
public class FineTuningController {

    private final FineTuningService fineTuningService;

    // ============================================================
    // STATUS
    // ============================================================
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getStatus() {
        log.info("📊 Fine-tuning status requested");
        return ResponseEntity.ok(fineTuningService.getFineTuningStatus());
    }

    // ============================================================
    // UPLOAD DATASET
    // ============================================================
    @PostMapping("/upload-dataset")
    public ResponseEntity<Map<String, Object>> uploadDataset(
            @RequestParam("file") MultipartFile file) {
        log.info("📤 Admin uploading dataset: {}", file.getOriginalFilename());

        try {
            String fileName = file.getOriginalFilename();
            if (fileName == null || !fileName.toLowerCase().endsWith(".csv")) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "error", "Le fichier doit être au format CSV"
                ));
            }

            if (file.getSize() > 100 * 1024 * 1024) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "error", "Le fichier est trop volumineux (max 100 MB)"
                ));
            }

            Map<String, Object> result = fineTuningService.uploadDataset(file);
            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("❌ Failed to upload dataset: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "success", false,
                            "error", e.getMessage()
                    ));
        }
    }

    // ============================================================
    // CHECK DATASET
    // ============================================================
    @GetMapping("/check-dataset")
    public ResponseEntity<Map<String, Object>> checkDataset() {
        log.info("🔍 Checking dataset existence");
        return ResponseEntity.ok(fineTuningService.checkDatasetExists());
    }

    // ============================================================
    // PREPARE DATA
    // ============================================================
    @PostMapping("/prepare")
    public ResponseEntity<Map<String, Object>> prepareData() {
        log.info("📊 Preparing training data");
        return ResponseEntity.ok(fineTuningService.prepareData());
    }

    // ============================================================
    // GENERATE MODELFILES
    // ============================================================
    @PostMapping("/generate-modelfile")
    public ResponseEntity<Map<String, Object>> generateModelfile() {
        log.info("📝 Generating Modelfile");
        return ResponseEntity.ok(fineTuningService.generateModelfile());
    }

    // ============================================================
    // START FINE-TUNING
    // ============================================================
    @PostMapping("/start")
    public ResponseEntity<Map<String, Object>> startFineTuning() {
        log.info("🚀 Starting fine-tuning");
        return ResponseEntity.ok(fineTuningService.startFineTuning());
    }

    // ============================================================
    // CREATE MODEL
    // ============================================================
    @PostMapping("/create-model")
    public ResponseEntity<Map<String, Object>> createModel() {
        log.info("🔧 Creating fine-tuned model");
        return ResponseEntity.ok(fineTuningService.createModel());
    }

    // ============================================================
    // SESSIONS
    // ============================================================
    @GetMapping("/session/{sessionId}")
    public ResponseEntity<Map<String, Object>> getSessionStatus(@PathVariable String sessionId) {
        log.info("📋 Getting session status: {}", sessionId);
        return ResponseEntity.ok(fineTuningService.getSessionStatus(sessionId));
    }

    @GetMapping("/sessions")
    public ResponseEntity<List<Map<String, Object>>> listSessions() {
        log.info("📋 Listing all training sessions");
        return ResponseEntity.ok(fineTuningService.listTrainingSessions());
    }

    // ============================================================
    // MODEL AVAILABLE
    // ============================================================
    @GetMapping("/model/available")
    public ResponseEntity<Map<String, Serializable>> isModelAvailable() {
        boolean available = fineTuningService.isFineTunedModelAvailable();
        return ResponseEntity.ok(Map.of(
                "available", available,
                "modelName", fineTuningService.getFineTuningStatus().get("modelName").toString()
        ));
    }

    // ============================================================
    // TOGGLE MODEL
    // ============================================================
    @PostMapping("/toggle/{active}")
    public ResponseEntity<Map<String, Object>> toggleModel(@PathVariable boolean active) {
        log.info("🔄 Toggling model: {}", active);
        return ResponseEntity.ok(fineTuningService.toggleModel(active));
    }
}