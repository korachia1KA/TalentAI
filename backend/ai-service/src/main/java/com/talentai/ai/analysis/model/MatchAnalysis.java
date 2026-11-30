package com.talentai.ai.analysis.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatchAnalysis {
    private Double score;
    private List<String> matchingSkills;
    private List<String> missingSkills;
    private List<String> partialSkills;
    private String justification;
    private String summary;
    private String recommendation; // INTERVIEW, CONSIDER, REVIEW, REJECT
    private String confidenceLevel; // HIGH, MEDIUM, LOW
    private Double estimatedAccuracy;
    private List<String> mcpInsights; // Insights de MCP
    private List<String> ragInsights; // Insights de RAG
}