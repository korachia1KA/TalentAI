package com.talentai.applicationservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "rapports_analyse_ia")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RapportAnalyseIA {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "date_execution", nullable = false)
    private LocalDateTime dateExecution;

    @Column(name = "version_modele")
    private String versionModele;

    @OneToOne
    @JoinColumn(name = "candidature_id", nullable = false, unique = true)
    private Candidature candidature;

    // ============================================================
    // SCORE MATCHING
    // ============================================================
    @Embedded
    private ScoreMatching scoreMatching;

    // ============================================================
    // PROFIL COMPORTEMENTAL
    // ============================================================
    @Embedded
    private ProfilComportemental profilComportemental;

    // ============================================================
    // GUIDE D'ENTRETIEN
    // ============================================================
    @OneToOne(mappedBy = "rapportAnalyseIA", cascade = CascadeType.ALL, orphanRemoval = true)
    private GuideEntretien guideEntretien;

    // ============================================================
    // ✅ RÉPONSE GLOBALE COMPLÈTE EN JSON
    // ============================================================
    @Column(name = "reponse_complete_json", columnDefinition = "TEXT")
    private String reponseCompleteJson;

    // ============================================================
    // SYNTHÈSE GLOBALE
    // ============================================================
    @Column(name = "score_global")
    private Double scoreGlobal;

    @Column(name = "recommandation_finale")
    private String recommandationFinale;

    @Column(name = "resume_global", columnDefinition = "TEXT")
    private String resumeGlobal;

    @Column(name = "rag_utilise")
    private Boolean ragUtilise;

    @Column(name = "mcp_utilise")
    private Boolean mcpUtilise;

    @Column(name = "fine_tuning_utilise")
    private Boolean fineTuningUtilise;

    @Column(name = "temps_analyse_ms")
    private Long tempsAnalyseMs;

    /**
     * Un rapport est considere complet quand au moins le score technique
     * est disponible.
     */
    public Boolean estComplet() {
        return this.scoreMatching != null
                && this.scoreMatching.getScoreTechnique() != null;
    }

    /**
     * Vérifie si le guide d'entretien est disponible
     */
    public Boolean aGuideEntretien() {
        return this.guideEntretien != null;
    }

    /**
     * Vérifie si la réponse complète est disponible
     */
    public Boolean aReponseComplete() {
        return this.reponseCompleteJson != null && !this.reponseCompleteJson.isEmpty();
    }
}