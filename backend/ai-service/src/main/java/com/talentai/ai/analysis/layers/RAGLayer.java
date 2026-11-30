package com.talentai.ai.analysis.layers;

import com.talentai.ai.analysis.core.AISystemContext;
import com.talentai.ai.analysis.entity.VectorEmbedding;
import com.talentai.ai.analysis.repository.VectorRepository;
import lombok.Builder;
import lombok.Data;
import com.talentai.ai.analysis.core.AISystemContext;  // ✅ IMPORT CORRECT

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class RAGLayer {

    private final EmbeddingModel embeddingModel;
    private final VectorRepository vectorRepository;

    private static final int DEFAULT_TOP_K = 5;
    private static final double DEFAULT_THRESHOLD = 0.7;

    /**
     * Enrichit le contexte avec RAG
     */
    public RAGData retrieveContext(String query, AISystemContext context) {
        log.info("📚 RAG Layer: Retrieving context for query: {}", query.substring(0, Math.min(100, query.length())));

        try {
            // 1. Générer l'embedding de la requête
            float[] queryEmbedding = embeddingModel.embed(query);
            List<Double> embedding = convertToDoubleList(queryEmbedding);

            // 2. Recherche de similarité
            List<VectorEmbedding> similarDocs = vectorRepository.findSimilarVectors(
                    vectorToString(embedding),
                    DEFAULT_THRESHOLD,
                    DEFAULT_TOP_K
            );

            // 3. Construire le contexte
            List<String> retrievedDocs = new ArrayList<>();
            for (VectorEmbedding doc : similarDocs) {
                retrievedDocs.add(doc.getContent());
            }

            RAGData ragData = RAGData.builder()
                    .query(query)
                    .retrievedDocuments(retrievedDocs)
                    .metadata(Map.of(
                            "topK", DEFAULT_TOP_K,
                            "threshold", DEFAULT_THRESHOLD,
                            "count", similarDocs.size()
                    ))
                    .formattedContext(formatContext(retrievedDocs))
                    .build();

            // 4. Stocker dans le contexte
            context.setRagData(ragData);
            context.addMetadata("ragCount", similarDocs.size());

            log.info("✅ RAG Layer: Retrieved {} documents", similarDocs.size());
            return ragData;

        } catch (Exception e) {
            log.warn("⚠️ RAG Layer failed: {}", e.getMessage());
            return RAGData.builder()
                    .formattedContext("RAG context unavailable.")
                    .retrievedDocuments(new ArrayList<>())
                    .build();
        }
    }

    /**
     * Formate les documents pour le prompt
     */
    private String formatContext(List<String> documents) {
        if (documents == null || documents.isEmpty()) {
            return "Aucun contexte supplémentaire disponible.";
        }

        StringBuilder sb = new StringBuilder();
        sb.append("=== CONTEXTE RÉCUPÉRÉ (RAG) ===\n\n");
        for (int i = 0; i < documents.size(); i++) {
            sb.append("--- Document ").append(i + 1).append(" ---\n");
            sb.append(documents.get(i)).append("\n\n");
        }
        return sb.toString();
    }

    /**
     * Convertit float[] en List<Double>
     */
    private List<Double> convertToDoubleList(float[] array) {
        List<Double> list = new ArrayList<>();
        for (float value : array) {
            list.add((double) value);
        }
        return list;
    }

    /**
     * Convertit List<Double> en string pour PostgreSQL
     */
    private String vectorToString(List<Double> vector) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < vector.size(); i++) {
            sb.append(vector.get(i));
            if (i < vector.size() - 1) sb.append(",");
        }
        sb.append("]");
        return sb.toString();
    }

    @Data
    @Builder
    public static class RAGData {
        private String query;
        private List<String> retrievedDocuments;
        private String formattedContext;
        private Map<String, Object> metadata;
    }
}