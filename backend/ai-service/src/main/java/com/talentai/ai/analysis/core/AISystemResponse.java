package com.talentai.ai.analysis.core;

import com.talentai.ai.analysis.model.InterviewGuide;
import com.talentai.ai.analysis.model.MatchAnalysis;
import com.talentai.ai.analysis.model.ParsedResume;
import com.talentai.ai.analysis.model.SoftSkillsAnalysis;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AISystemResponse {

    // Identification
    private String sessionId;
    private String analysisId;

    // Résultats complets
    private ParsedResume parsedResume;
    private MatchAnalysis matchAnalysis;
    private SoftSkillsAnalysis softSkills;
    private InterviewGuide interviewGuide;

    // Synthèse
    private String summary;
    private String recommendation;  // STRONG_INTERVIEW, INTERVIEW, CONSIDER, REVIEW, REJECT
    private Double overallScore;

    // Métriques
    private long processingTimeMs;
    private String modelUsed;
    private boolean ragUsed;
    private boolean mcpUsed;
    private boolean fineTuningUsed;

    // RAG spécifique
    private List<String> ragSources;

    // MCP spécifique
    private String mcpSessionId;
    private String mcpModel;

    // Erreurs
    private String error;

    public boolean isSuccess() {
        return error == null || error.isEmpty();
    }

    public static AISystemResponse error(String sessionId, String error) {
        return AISystemResponse.builder()
                .sessionId(sessionId)
                .error(error)
                .build();
    }
}