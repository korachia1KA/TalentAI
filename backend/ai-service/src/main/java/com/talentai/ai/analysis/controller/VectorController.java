// src/main/java/com/talentai/ai/analysis/controller/VectorController.java

package com.talentai.ai.analysis.controller;

import com.talentai.ai.analysis.service.VectorIndexingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/ai/vector")
@RequiredArgsConstructor
@Slf4j
public class VectorController {

    private final VectorIndexingService vectorIndexingService;

    // ============================================================
    // UPLOAD
    // ============================================================

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadFile(
            @RequestParam("file") MultipartFile file) {
        log.info("📤 Upload du fichier: {}", file.getOriginalFilename());

        try {
            Map<String, Object> result = vectorIndexingService.uploadFile(file);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("❌ Erreur upload: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "error", e.getMessage()
            ));
        }
    }

    // ============================================================
    // INDEX
    // ============================================================

    @PostMapping("/index")
    public ResponseEntity<Map<String, Object>> indexFile(
            @RequestParam String filePath,
            @RequestParam(defaultValue = "DOCUMENT") String contentType,
            @RequestParam(required = false) String metadata) {
        log.info("📚 Indexation du fichier: {}", filePath);

        try {
            Map<String, Object> result = vectorIndexingService.indexFileFromPath(filePath, contentType, metadata);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("❌ Erreur indexation: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "error", e.getMessage()
            ));
        }
    }

    // ============================================================
    // UPLOAD + INDEX
    // ============================================================

    @PostMapping("/upload-and-index")
    public ResponseEntity<Map<String, Object>> uploadAndIndex(
            @RequestParam("file") MultipartFile file,
            @RequestParam(defaultValue = "DOCUMENT") String contentType,
            @RequestParam(required = false) String metadata) {
        log.info("📤 Upload et indexation: {}", file.getOriginalFilename());

        try {
            Map<String, Object> uploadResult = vectorIndexingService.uploadFile(file);

            if (!(Boolean) uploadResult.getOrDefault("success", false)) {
                return ResponseEntity.badRequest().body(uploadResult);
            }

            String filePath = (String) uploadResult.get("filePath");
            Map<String, Object> indexResult = vectorIndexingService.indexFileFromPath(filePath, contentType, metadata);

            Map<String, Object> result = new HashMap<>();
            result.putAll(indexResult);
            result.put("uploadPath", filePath);
            result.put("fileName", uploadResult.get("fileName"));
            result.put("fileSize", uploadResult.get("size"));

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("❌ Erreur: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "error", e.getMessage()
            ));
        }
    }

    // ============================================================
    // RECHERCHE
    // ============================================================

    @PostMapping("/search")
    public ResponseEntity<Map<String, Object>> search(
            @RequestParam String query,
            @RequestParam(defaultValue = "5") int topK,
            @RequestParam(defaultValue = "0.9") double threshold) {
        log.info("🔍 Recherche vectorielle: {}", query);
        Map<String, Object> result = vectorIndexingService.search(query, topK, threshold);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/search/type")
    public ResponseEntity<Map<String, Object>> searchByType(
            @RequestParam String query,
            @RequestParam String contentType,
            @RequestParam(defaultValue = "5") int topK,
            @RequestParam(defaultValue = "0.7") double threshold) {
        log.info("🔍 Recherche vectorielle - Type: {}, Query: {}", contentType, query);
        Map<String, Object> result = vectorIndexingService.searchByType(query, contentType, topK, threshold);
        return ResponseEntity.ok(result);
    }

    // ============================================================
    // ADMIN
    // ============================================================

    @DeleteMapping("/clear")
    public ResponseEntity<Map<String, Object>> clearDatabase() {
        log.info("🗑️ Nettoyage de la base vectorielle");
        vectorIndexingService.clearAll();
        return ResponseEntity.ok(Map.of("success", true, "message", "Base vectorielle vidée"));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        log.info("📊 Statistiques de la base vectorielle");
        return ResponseEntity.ok(vectorIndexingService.getStats());
    }
}