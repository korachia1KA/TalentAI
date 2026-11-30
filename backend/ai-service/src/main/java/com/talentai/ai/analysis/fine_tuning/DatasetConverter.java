// src/main/java/com/talentai/ai/finetuning/DatasetConverter.java
package com.talentai.ai.analysis.fine_tuning;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.*;

@Component
@RequiredArgsConstructor
@Slf4j
public class DatasetConverter {

    private final ObjectMapper objectMapper;

    /**
     * Convertit le dataset CSV en format JSONL pour Ollama
     */
    public void convertCSVtoJSONL(String csvPath, String outputPath) throws IOException {
        log.info("📊 Converting CSV to JSONL: {}", csvPath);

        // Vérifier que le fichier existe
        if (!Files.exists(Paths.get(csvPath))) {
            log.warn("⚠️ CSV file not found: {}", csvPath);
            return;
        }

        List<String> lines = Files.readAllLines(Paths.get(csvPath));
        List<Map<String, Object>> trainingData = new ArrayList<>();

        // Ignorer l'en-tête (première ligne)
        for (int i = 1; i < lines.size(); i++) {
            String line = lines.get(i);
            if (line.trim().isEmpty()) continue;

            try {
                Map<String, Object> entry = parseCSVLine(line);
                if (entry != null && entry.containsKey("resume") && entry.containsKey("job")) {
                    trainingData.add(entry);
                }
            } catch (Exception e) {
                log.warn("⚠️ Erreur à la ligne {}: {}", i, e.getMessage());
            }
        }

        // Écrire en JSONL
        try (BufferedWriter writer = new BufferedWriter(new FileWriter(outputPath))) {
            for (Map<String, Object> entry : trainingData) {
                writer.write(objectMapper.writeValueAsString(entry));
                writer.newLine();
            }
        }

        log.info("✅ Conversion terminée: {} échantillons", trainingData.size());
    }

    /**
     * Parse une ligne CSV en Map
     */
    private Map<String, Object> parseCSVLine(String line) {
        String[] parts = splitCSVLine(line);
        if (parts.length < 3) return null;

        Map<String, Object> entry = new HashMap<>();
        entry.put("resume", cleanText(parts[0]));
        entry.put("job", cleanText(parts[1]));

        try {
            double score = Double.parseDouble(parts[2].trim());
            entry.put("expectedScore", Math.round(score * 10) / 10.0);

            // Convertir le score en recommandation
            String recommendation = convertScoreToRecommendation(score);
            entry.put("expectedRecommendation", recommendation);

        } catch (NumberFormatException e) {
            return null;
        }

        return entry;
    }

    private String cleanText(String text) {
        if (text == null) return "";
        return text.replaceAll("^\"|\"$", "").trim();
    }

    /**
     * Convertit un score en recommandation
     */
    private String convertScoreToRecommendation(double score) {
        if (score >= 85) return "STRONG_INTERVIEW";
        if (score >= 70) return "INTERVIEW";
        if (score >= 50) return "CONSIDER";
        if (score >= 30) return "REVIEW";
        return "REJECT";
    }

    /**
     * Split une ligne CSV en ignorant les virgules entre guillemets
     */
    private String[] splitCSVLine(String line) {
        List<String> result = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean inQuotes = false;

        for (char c : line.toCharArray()) {
            if (c == '"') {
                inQuotes = !inQuotes;
            } else if (c == ',' && !inQuotes) {
                result.add(current.toString());
                current = new StringBuilder();
            } else {
                current.append(c);
            }
        }
        result.add(current.toString());

        return result.toArray(new String[0]);
    }
}