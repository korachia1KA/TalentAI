package com.talentai.dashboard.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "rapports_statistiques")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RapportStatistique {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private LocalDateTime dateGeneration;

    @Enumerated(EnumType.STRING)
    private PeriodeRapport typePeriode;

    @Embedded
    private IndicateurPerformance indicateurPerformance;

    @Embedded
    private DemographieUtilisateur demographieUtilisateur;

    @OneToMany(mappedBy = "rapportStatistique",
            cascade = CascadeType.ALL,
            orphanRemoval = true)
    private List<TendanceMensuelle> tendancesMensuelles;

    public void genererSnapshot() {
        this.dateGeneration = LocalDateTime.now();
    }

    public String exporterDonnees(String format) {
        return "Export au format : " + format;
    }
}
