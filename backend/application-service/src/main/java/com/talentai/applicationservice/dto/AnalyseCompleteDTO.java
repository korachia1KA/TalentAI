package com.talentai.applicationservice.dto;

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

    // ============================================================
    // SCORE MATCHING
    // ============================================================
    private Double scoreTechnique;
    private String justification;
    private List<String> competencesValidees;
    private List<String> competencesManquantes;
    private List<String> competencesPartielles;
    private String recommandation;

    // ============================================================
    // SOFT SKILLS
    // ============================================================
    private Double alignementCulturel;
    private List<String> softSkillsDetectees;
    private List<String> forces;
    private List<String> faiblesses;
    private String syntheseSoftSkills;

    // ============================================================
    // GUIDE D'ENTRETIEN
    // ============================================================
    private List<String> questionsTechniques;
    private List<String> questionsApprofondissement;
    private List<String> questionsComportementales;
    private List<String> pointsForts;
    private List<String> zonesOmbre;
    private List<String> competencesEvaluer;
    private String strategieGlobale;
    private String niveauDifficulte;
    private Integer dureeEstimee;

    // ============================================================
    // SYNTHÈSE GLOBALE
    // ============================================================
    private Double scoreGlobal;
    private String recommandationFinale;
    private String resumeCandidat;
    private String modeleUtilise;
    private Long tempsAnalyseMs;
    private Boolean ragUtilise;
    private Boolean mcpUtilise;
    private Boolean fineTuningUtilise;

    // ============================================================
    // MÉTADONNÉES
    // ============================================================
    private String sessionId;
    private String candidatureId;
    private String niveauConfiance;
    private Double estimationPrecision;
}