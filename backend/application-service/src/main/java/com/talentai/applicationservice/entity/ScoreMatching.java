package com.talentai.applicationservice.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embeddable;
import jakarta.persistence.JoinColumn;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScoreMatching {

    private Double scoreTechnique;

    @Column(length = 2000)
    private String justificationTextuelle;

    @ElementCollection
    @CollectionTable(name = "score_competences_validees",
            joinColumns = @JoinColumn(name = "rapport_id"))
    @Builder.Default
    private List<String> competencesValidees = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "score_competences_manquantes",
            joinColumns = @JoinColumn(name = "rapport_id"))
    @Builder.Default
    private List<String> competencesManquantes = new ArrayList<>();
}
