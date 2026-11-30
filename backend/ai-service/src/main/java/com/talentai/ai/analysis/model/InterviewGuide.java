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
public class InterviewGuide {
    private List<String> technicalQuestions;
    private List<String> probingQuestions;
    private List<String> behavioralQuestions;
    private List<String> redFlags;
    private List<String> greenFlags;
    private Map<String, String> scoringRubric;
    private String overallStrategy;
}