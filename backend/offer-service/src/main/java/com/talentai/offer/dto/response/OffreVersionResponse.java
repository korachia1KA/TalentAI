package com.talentai.offer.dto.response;

import com.talentai.offer.entity.enums.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OffreVersionResponse {

    private UUID id;
    private Integer numeroVersion;
    private String titreSnapshot;
    private String descriptionSnapshot;
    private LocalDateTime dateModification;
    private UUID modifiePar;
    private String raisonModification;
    private Double salaireMinSnapshot;
    private Double salaireMaxSnapshot;
    private Devise salaireDeviseSnapshot;
    private PeriodiciteSalaire salairePeriodiciteSnapshot;
    private Boolean salaireNegociableSnapshot;
    private LocalDateTime dateExpirationSnapshot;
    private Boolean urgenteSnapshot;
    private NiveauExperience niveauExperienceSnapshot;
    private NiveauEtude niveauEtudeSnapshot;
    private TypeContrat typeContratSnapshot;
    private ModeTravail modeTravailSnapshot;
}