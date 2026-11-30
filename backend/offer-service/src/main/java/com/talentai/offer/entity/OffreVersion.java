package com.talentai.offer.entity;

import com.talentai.offer.entity.enums.*;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OffreVersion {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private Integer numeroVersion;

    private String titreSnapshot;

    @Column(length = 5000)
    private String descriptionSnapshot;

    private LocalDateTime dateModification;

    private UUID modifiePar;

    private String raisonModification;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "offre_id")
    private Offre offre;

    // Snapshot des champs de salaire
    private Double salaireMinSnapshot;
    private Double salaireMaxSnapshot;

    @Enumerated(EnumType.STRING)
    private Devise salaireDeviseSnapshot;

    @Enumerated(EnumType.STRING)
    private PeriodiciteSalaire salairePeriodiciteSnapshot;

    private Boolean salaireNegociableSnapshot;

    // Snapshot des autres champs
    private LocalDateTime dateExpirationSnapshot;
    private Boolean urgenteSnapshot;

    @Enumerated(EnumType.STRING)
    private NiveauExperience niveauExperienceSnapshot;

    @Enumerated(EnumType.STRING)
    private NiveauEtude niveauEtudeSnapshot;

    @Enumerated(EnumType.STRING)
    private TypeContrat typeContratSnapshot;

    @Enumerated(EnumType.STRING)
    private ModeTravail modeTravailSnapshot;
}