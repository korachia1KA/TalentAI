// src/main/java/com/talentai/ai/analysis/service/EmbeddingService.java
package com.talentai.ai.analysis.service;

import com.talentai.ai.analysis.entity.VectorEmbedding;
import com.talentai.ai.analysis.repository.VectorRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.embedding.EmbeddingModel;  // ✅ Spring AI
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmbeddingService {

    // ✅ Spring AI crée automatiquement ce bean
    // Configuration dans application.yml:
    // spring.ai.ollama.embedding.model=nomic-embed-text
    private final EmbeddingModel embeddingModel;

    private final VectorRepository vectorRepository;

    @Value("${app.rag.embedding-model:nomic-embed-text}")
    private String embeddingModelName;

    private final Map<String, List<Double>> embeddingCache = new HashMap<>();

    /**
     * Génère un embedding pour un texte
     */
    public List<Double> generateEmbedding(String text) {
        if (text == null || text.isEmpty()) {
            log.warn("⚠️ Texte vide, retourne un embedding par défaut");
            return createEmptyEmbedding();
        }

        String cacheKey = text.hashCode() + "_" + embeddingModelName;
        if (embeddingCache.containsKey(cacheKey)) {
            log.debug("✅ Embedding récupéré depuis le cache");
            return embeddingCache.get(cacheKey);
        }

        try {
            log.debug("🔄 Génération d'embedding pour: {} caractères", text.length());

            // ✅ Spring AI retourne un float[]
            float[] embeddingArray = embeddingModel.embed(text);

            // ✅ Convertir float[] en List<Double>
            List<Double> embedding = new ArrayList<>();
            for (float value : embeddingArray) {
                embedding.add((double) value);
            }

            // ✅ Mettre en cache
            if (embeddingCache.size() < 200) {
                embeddingCache.put(cacheKey, embedding);
            }

            log.debug("✅ Embedding généré: {} dimensions", embedding.size());
            return embedding;

        } catch (Exception e) {
            log.error("❌ Erreur génération embedding: {}", e.getMessage());
            return createEmptyEmbedding();
        }
    }

    /**
     * Convertit List<Double> en string pour PostgreSQL
     */
    public String vectorToString(List<Double> vector) {
        if (vector == null || vector.isEmpty()) {
            return createEmptyVectorString();
        }
        return vector.stream()
                .map(String::valueOf)
                .collect(Collectors.joining(",", "[", "]"));
    }

    /**
     * Recherche par similarité
     */
    @Transactional(readOnly = true)
    public List<VectorEmbedding> searchSimilar(String query, int topK, double threshold) {
        try {
            List<Double> queryEmbedding = generateEmbedding(query);
            String vectorString = vectorToString(queryEmbedding);
            return vectorRepository.findSimilarVectors(vectorString, threshold, topK);
        } catch (Exception e) {
            log.error("❌ Erreur recherche: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    /**
     * Recherche par similarité avec filtrage par type
     */
    @Transactional(readOnly = true)
    public List<VectorEmbedding> searchSimilarByType(String query, String contentType, int topK, double threshold) {
        try {
            List<Double> queryEmbedding = generateEmbedding(query);
            String vectorString = vectorToString(queryEmbedding);
            return vectorRepository.findSimilarVectorsByType(vectorString, contentType, threshold, topK);
        } catch (Exception e) {
            log.error("❌ Erreur recherche par type: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    // ============================================================
    // MÉTHODES PRIVÉES
    // ============================================================

    private List<Double> createEmptyEmbedding() {
        List<Double> empty = new ArrayList<>();
        for (int i = 0; i < 768; i++) {
            empty.add(0.0);
        }
        return empty;
    }

    private String createEmptyVectorString() {
        return "[" + String.join(",", Collections.nCopies(768, "0.0")) + "]";
    }

    public void clearCache() {
        embeddingCache.clear();
        log.info("🗑️ Cache des embeddings vidé");
    }

    public Map<String, Object> getCacheStats() {
        return Map.of(
                "cacheSize", embeddingCache.size(),
                "maxCacheSize", 200,
                "embeddingModel", embeddingModelName
        );
    }
}