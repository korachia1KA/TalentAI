package com.talentai.applicationservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "analyses_ml",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"candidature_id", "model_name"}
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalyseML {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    /**
     * Candidature analysée
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidature_id", nullable = false)
    private Candidature candidature;

    /**
     * Modèle utilisé
     *
     * logistic_regression
     * random_forest
     * xgboost
     * lightgbm
     * catboost
     */
    @Column(name = "model_name", nullable = false)
    private String modelName;

    /**
     * Version du modèle
     */
    @Column(name = "model_version")
    private String modelVersion;

    /**
     * 0 = non match
     * 1 = match
     */
    @Column(nullable = false)
    private Integer prediction;

    /**
     * Probabilité de non-match
     */
    @Column(name = "probability_no_match")
    private Double probabilityNoMatch;

    /**
     * Probabilité de match
     */
    @Column(name = "probability_match")
    private Double probabilityMatch;

    /**
     * Décision finale
     */
    @Column(name = "is_shortlisted")
    private Boolean shortlisted;

    /**
     * Analyse SHAP complète
     */
    @Column(name = "shap_factors", columnDefinition = "TEXT")
    private String shapFactors;

    /**
     * Explication générée par Ollama à partir de SHAP
     */
    @Column(name = "shap_explanation", columnDefinition = "TEXT")
    private String shapExplanation;

    /**
     * Analyse LIME complète
     */
    @Column(name = "lime_factors", columnDefinition = "TEXT")
    private String limeFactors;

    /**
     * Explication générée par Ollama à partir de LIME
     */
    @Column(name = "lime_explanation", columnDefinition = "TEXT")
    private String limeExplanation;

    /**
     * Date de l'analyse
     */
    @Column(name = "date_execution", nullable = false)
    private LocalDateTime dateExecution;

    @PrePersist
    protected void onCreate() {
        if (dateExecution == null) {
            dateExecution = LocalDateTime.now();
        }
    }
}