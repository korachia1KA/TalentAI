package com.talentai.ai.analysis.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SoftSkillsAnalysis {
    private Double culturalAlignment;
    private List<String> softSkillsDetected;
    private List<String> strengths;
    private List<String> weaknesses;
    private String synthesis;
    private String recommendation; // INTERVIEW, CONSIDER, REJECT
}