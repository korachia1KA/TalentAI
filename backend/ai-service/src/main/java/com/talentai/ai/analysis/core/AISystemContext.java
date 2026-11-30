package com.talentai.ai.analysis.core;

import com.talentai.ai.analysis.layers.RAGLayer;
import com.talentai.ai.analysis.layers.MCPLayer;
import com.talentai.ai.analysis.model.InterviewGuide;
import com.talentai.ai.analysis.model.MatchAnalysis;
import com.talentai.ai.analysis.model.ParsedResume;
import com.talentai.ai.analysis.model.SoftSkillsAnalysis;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Data
@Builder
public class AISystemContext {
    // ID unique pour traçabilité
    private String sessionId;
    private UUID candidatureId;
    private UUID recruteurId;
    private UUID candidatId;

    // Données d'entrée
    private String resumeText;
    private String motivationLetter;
    private String jobDescription;
    private String jobTitle;

    // Données parsées
    private ParsedResume parsedResume;

    // Analyses
    private MatchAnalysis matchAnalysis;
    private SoftSkillsAnalysis softSkillsAnalysis;
    private InterviewGuide interviewGuide;

    // RAG Context (intégré)
    private RAGLayer.RAGData ragData;

    // MCP Context (intégré)
    private MCPLayer.MCPData mcpData;

    // Métadonnées
    private Map<String, Object> metadata;
    private LocalDateTime timestamp;
    private long processingTimeMs;

    // Statut
    private String status; // PENDING, PROCESSING, COMPLETED, ERROR

    public void addMetadata(String key, Object value) {
        if (metadata == null) {
            metadata = new HashMap<>();
        }
        metadata.put(key, value);
    }

    public Object getMetadata(String key) {
        return metadata != null ? metadata.get(key) : null;
    }

    public boolean hasError() {
        return "ERROR".equals(status);
    }

    public boolean isCompleted() {
        return "COMPLETED".equals(status);
    }
}