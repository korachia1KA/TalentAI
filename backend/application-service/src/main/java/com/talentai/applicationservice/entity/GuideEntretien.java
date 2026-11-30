package com.talentai.applicationservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "guides_entretien")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GuideEntretien {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne
    @JoinColumn(name = "rapport_analyse_ia_id", nullable = false, unique = true)
    private RapportAnalyseIA rapportAnalyseIA;

    // ============================================================
    // QUESTIONS
    // ============================================================
    @ElementCollection
    @CollectionTable(name = "guide_questions_techniques",
            joinColumns = @JoinColumn(name = "guide_id"))
    @Builder.Default
    private List<String> questionsTechniques = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "guide_questions_comportementales",
            joinColumns = @JoinColumn(name = "guide_id"))
    @Builder.Default
    private List<String> questionsComportementales = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "guide_questions_approfondissement",
            joinColumns = @JoinColumn(name = "guide_id"))
    @Builder.Default
    private List<String> questionsApprofondissement = new ArrayList<>();

    // ============================================================
    // POINTS
    // ============================================================
    @ElementCollection
    @CollectionTable(name = "guide_points_forts",
            joinColumns = @JoinColumn(name = "guide_id"))
    @Builder.Default
    private List<String> pointsForts = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "guide_zones_ombre",
            joinColumns = @JoinColumn(name = "guide_id"))
    @Builder.Default
    private List<String> zonesOmbre = new ArrayList<>();

    // ============================================================
    // COMPÉTENCES
    // ============================================================
    @ElementCollection
    @CollectionTable(name = "guide_competences_evaluer",
            joinColumns = @JoinColumn(name = "guide_id"))
    @Builder.Default
    private List<String> competencesEvaluer = new ArrayList<>();

    // ============================================================
    // STRATÉGIE
    // ============================================================
    @Column(name = "strategie_globale", columnDefinition = "TEXT")
    private String strategieGlobale;

    @Column(name = "niveau_difficulte")
    private String niveauDifficulte;

    @Column(name = "duree_estimee")
    private Integer dureeEstimee;

    // ============================================================
    // ✅ JSON COMPLET
    // ============================================================
    @Column(name = "donnees_json", columnDefinition = "TEXT")
    private String donneesJson;
}