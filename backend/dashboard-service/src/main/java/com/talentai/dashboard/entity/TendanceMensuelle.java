package com.talentai.dashboard.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "tendances_mensuelles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TendanceMensuelle {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private String anneeMois;

    private Long volumeCandidatures;

    private Long recrutementsReussis;

    private Long nouvellesOffresPubliees;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rapport_statistique_id")
    @JsonIgnore  // ✅ AJOUTER CETTE ANNOTATION
    private RapportStatistique rapportStatistique;
}