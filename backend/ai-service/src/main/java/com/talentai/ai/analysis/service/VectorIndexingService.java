// src/main/java/com/talentai/ai/analysis/service/VectorIndexingService.java

package com.talentai.ai.analysis.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.opencsv.CSVReader;
import com.opencsv.CSVReaderBuilder;
import com.talentai.ai.analysis.entity.VectorEmbedding;
import com.talentai.ai.analysis.repository.VectorRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.tika.Tika;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class VectorIndexingService {

    private final VectorRepository vectorRepository;
    private final EmbeddingService embeddingService;
    private final ObjectMapper objectMapper;
    private final Tika tika = new Tika();

    @Value("${storage.location:C:/uploads}")
    private String uploadDir;

    // ============================================================
    // UPLOAD
    // ============================================================

    public Map<String, Object> uploadFile(MultipartFile file) {
        log.info("📤 Sauvegarde du fichier dans: {}", uploadDir);

        try {
            File dir = new File(uploadDir);
            if (!dir.exists()) {
                dir.mkdirs();
                log.info("📁 Dossier créé: {}", uploadDir);
            }

            String timestamp = String.valueOf(System.currentTimeMillis());
            String fileName = "rag_" + timestamp + "_" + file.getOriginalFilename();
            String filePath = uploadDir + File.separator + fileName;

            File destFile = new File(filePath);
            file.transferTo(destFile);

            long fileSize = file.getSize();
            log.info("✅ Fichier sauvegardé: {} ({} bytes)", filePath, fileSize);

            return Map.of(
                    "success", true,
                    "message", "Fichier uploadé avec succès dans " + uploadDir,
                    "fileName", fileName,
                    "filePath", filePath,
                    "size", fileSize,
                    "sizeMB", String.format("%.2f MB", fileSize / (1024.0 * 1024.0))
            );

        } catch (Exception e) {
            log.error("❌ Erreur sauvegarde: {}", e.getMessage());
            return Map.of("success", false, "error", e.getMessage());
        }
    }

    // ============================================================
    // INDEX depuis le chemin
    // ============================================================

    @Transactional
    public Map<String, Object> indexFileFromPath(String filePath, String contentType, String metadataJson) {
        try {
            log.info("📄 Indexation du fichier: {}", filePath);

            File file = new File(filePath);
            if (!file.exists()) {
                return Map.of("success", false, "error", "Fichier non trouvé: " + filePath);
            }

            byte[] fileBytes = Files.readAllBytes(Paths.get(filePath));
            String rawContent = tika.parseToString(new ByteArrayInputStream(fileBytes));

            if (rawContent == null || rawContent.isEmpty()) {
                return Map.of("success", false, "error", "Impossible d'extraire le texte du fichier");
            }

            // ✅ Nettoyer le contenu
            String content = cleanContent(rawContent);

            log.info("📝 Texte original: {} caractères, Texte nettoyé: {} caractères",
                    rawContent.length(), content.length());

            Map<String, Object> metadata = new HashMap<>();
            if (metadataJson != null && !metadataJson.isEmpty()) {
                metadata = objectMapper.readValue(metadataJson, Map.class);
            }
            metadata.put("fileName", file.getName());
            metadata.put("filePath", filePath);
            metadata.put("fileSize", file.length());
            metadata.put("contentType", contentType);

            return indexDocument(content, contentType, objectMapper.writeValueAsString(metadata));

        } catch (Exception e) {
            log.error("❌ Erreur indexation: {}", e.getMessage());
            return Map.of("success", false, "error", e.getMessage());
        }
    }

    private String cleanContent(String rawContent) {
        if (rawContent == null || rawContent.isEmpty()) return "";

        Set<String> allSkills = new LinkedHashSet<>();
        Set<String> allRoles = new LinkedHashSet<>();
        Set<String> allRequiredSkills = new LinkedHashSet<>();

        try (CSVReader reader = new CSVReaderBuilder(new StringReader(rawContent))
                .withSkipLines(1)
                .build()) {

            String[] nextLine;
            while ((nextLine = reader.readNext()) != null) {
                if (nextLine.length < 10) continue;

                // resume_skills
                if (nextLine.length > 2 && nextLine[2] != null) {
                    String[] skills = nextLine[2].split(",");
                    for (String skill : skills) {
                        String clean = skill.trim().replaceAll("\\s+", " ");
                        if (clean.length() > 1) allSkills.add(clean);
                    }
                }

                // job_role
                if (nextLine.length > 8 && nextLine[8] != null) {
                    String role = nextLine[8].trim().replaceAll("\\s+", " ");
                    if (role.length() > 1) allRoles.add(role);
                }

                // required_skills
                if (nextLine.length > 9 && nextLine[9] != null) {
                    String[] skills = nextLine[9].split(",");
                    for (String skill : skills) {
                        String clean = skill.trim().replaceAll("\\s+", " ");
                        if (clean.length() > 1) allRequiredSkills.add(clean);
                    }
                }
            }
        } catch (Exception e) {
            log.error("Erreur parsing CSV: {}", e.getMessage());
            return rawContent;
        }

        // ✅ Construire un texte très court et répétitif pour renforcer les mots-clés
        StringBuilder cleanText = new StringBuilder();

        // Ajouter chaque compétence plusieurs fois pour augmenter le poids
        for (String skill : allSkills) {
            cleanText.append(skill).append(" ").append(skill).append(" ").append(skill).append(" ");
        }
        for (String role : allRoles) {
            cleanText.append(role).append(" ").append(role).append(" ");
        }
        for (String req : allRequiredSkills) {
            cleanText.append(req).append(" ").append(req).append(" ");
        }

        String result = cleanText.toString().trim();
        log.info("📊 Statistiques du nettoyage:");
        log.info("   - Compétences uniques: {}", allSkills.size());
        log.info("   - Rôles uniques: {}", allRoles.size());
        log.info("   - Compétences requises: {}", allRequiredSkills.size());
        log.info("📝 Taille du texte nettoyé: {} caractères", result.length());
        log.info("📝 Aperçu: {}", result.length() > 200 ? result.substring(0, 200) : result);

        return result.length() > 0 ? result : rawContent;
    }
    // ============================================================
    // INDEX Document
    // ============================================================

    @Transactional
    public Map<String, Object> indexDocument(String content, String contentType, String metadataJson) {
        try {
            Map<String, Object> metadata = new HashMap<>();
            if (metadataJson != null && !metadataJson.isEmpty()) {
                metadata = objectMapper.readValue(metadataJson, Map.class);
            }

            List<Double> vector = embeddingService.generateEmbedding(content);
            String vectorString = embeddingService.vectorToString(vector);

            VectorEmbedding embedding = VectorEmbedding.builder()
                    .content(content)
                    .contentType(contentType)
                    .metadata(objectMapper.writeValueAsString(metadata))
                    .embeddingModel("nomic-embed-text")
                    .embeddingVector(vectorString)
                    .build();

            VectorEmbedding saved = vectorRepository.save(embedding);

            log.info("✅ Document indexé - ID: {}, Type: {}", saved.getId(), contentType);
            return Map.of(
                    "success", true,
                    "id", saved.getId().toString(),
                    "contentType", contentType,
                    "message", "Document indexé avec succès"
            );

        } catch (Exception e) {
            log.error("❌ Erreur d'indexation: {}", e.getMessage());
            return Map.of("success", false, "error", e.getMessage());
        }
    }

    // ============================================================
    // SEARCH
    // ============================================================

    @Transactional(readOnly = true)
    public Map<String, Object> search(String query, int topK, double threshold) {
        try {
            log.info("🔍 Recherche: {} (topK={}, threshold={})", query, topK, threshold);

            List<VectorEmbedding> results = embeddingService.searchSimilar(query, topK, threshold);

            List<Map<String, Object>> documents = results.stream().map(emb -> {
                Map<String, Object> doc = new HashMap<>();
                doc.put("id", emb.getId().toString());
                doc.put("content", emb.getContent());
                doc.put("contentType", emb.getContentType());
                try {
                    if (emb.getMetadata() != null && !emb.getMetadata().isEmpty()) {
                        doc.put("metadata", objectMapper.readValue(emb.getMetadata(), Map.class));
                    }
                } catch (Exception e) {
                    doc.put("metadata", emb.getMetadata());
                }
                return doc;
            }).collect(Collectors.toList());

            log.info("✅ Résultats trouvés: {}", documents.size());

            return Map.of(
                    "success", true,
                    "query", query,
                    "results", documents,
                    "count", documents.size()
            );

        } catch (Exception e) {
            log.error("❌ Erreur de recherche: {}", e.getMessage());
            return Map.of("success", false, "error", e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public Map<String, Object> searchByType(String query, String contentType, int topK, double threshold) {
        try {
            List<VectorEmbedding> results = embeddingService.searchSimilarByType(query, contentType, topK, threshold);

            List<Map<String, Object>> documents = results.stream().map(emb -> {
                Map<String, Object> doc = new HashMap<>();
                doc.put("id", emb.getId().toString());
                doc.put("content", emb.getContent());
                doc.put("contentType", emb.getContentType());
                try {
                    if (emb.getMetadata() != null && !emb.getMetadata().isEmpty()) {
                        doc.put("metadata", objectMapper.readValue(emb.getMetadata(), Map.class));
                    }
                } catch (Exception e) {
                    doc.put("metadata", emb.getMetadata());
                }
                return doc;
            }).collect(Collectors.toList());

            return Map.of(
                    "success", true,
                    "query", query,
                    "contentType", contentType,
                    "results", documents,
                    "count", documents.size()
            );

        } catch (Exception e) {
            log.error("❌ Erreur de recherche par type: {}", e.getMessage());
            return Map.of("success", false, "error", e.getMessage());
        }
    }

    // ============================================================
    // ADMIN
    // ============================================================

    @Transactional
    public void clearAll() {
        vectorRepository.deleteAll();
        log.info("🗑️ Base vectorielle vidée");
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getStats() {
        long total = vectorRepository.count();
        List<VectorEmbedding> all = vectorRepository.findAll();

        Map<String, Long> contentTypeStats = all.stream()
                .collect(Collectors.groupingBy(
                        v -> v.getContentType() != null ? v.getContentType() : "UNKNOWN",
                        Collectors.counting()
                ));

        return Map.of(
                "totalDocuments", total,
                "contentTypeStats", contentTypeStats,
                "embeddingModel", "nomic-embed-text"
        );
    }
}