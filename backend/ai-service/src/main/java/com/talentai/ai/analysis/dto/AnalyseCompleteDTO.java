// src/main/java/com/talentai/ai/analysis/dto/AnalyseCompleteDTO.java
package com.talentai.ai.analysis.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyseCompleteDTO {

    // Score Matching
    private Double scoreTechnique;
    private String justification;
    private List<String> competencesValidees;
    private List<String> competencesManquantes;
    private List<String> competencesPartielles;
    private String recommandation;

    // Soft Skills
    private Double alignementCulturel;
    private List<String> softSkillsDetectees;
    private List<String> forces;
    private List<String> faiblesses;
    private String syntheseSoftSkills;

    // Guide Entretien
    private List<String> questionsTechniques;
    private List<String> questionsApprofondissement;
    private List<String> questionsComportementales;
    private List<String> pointsForts;
    private List<String> zonesOmbre;
    private List<String> competencesEvaluer;
    private String strategieGlobale;
    private String niveauDifficulte;
    private Integer dureeEstimee;

    // Synthèse Globale
    private Double scoreGlobal;
    private String recommandationFinale;
    private String resumeCandidat;
    private String modeleUtilise;
    private Long tempsAnalyseMs;
    private Boolean ragUtilise;
    private Boolean mcpUtilise;
    private Boolean fineTuningUtilise;

    // Métadonnées
    private String sessionId;
    private String candidatureId;
    private String niveauConfiance;
    private Double estimationPrecision;
}