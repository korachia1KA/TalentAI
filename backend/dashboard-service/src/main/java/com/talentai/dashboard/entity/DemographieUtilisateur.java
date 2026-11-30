package com.talentai.dashboard.entity;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DemographieUtilisateur {

    private Long totalCandidatsInscrits;

    private Long totalRecruteursInscrits;

    private Long totalComptesActifs;

    private Long totalComptesDesactives;
}