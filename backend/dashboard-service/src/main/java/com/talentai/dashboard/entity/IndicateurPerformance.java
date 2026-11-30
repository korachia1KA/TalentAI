package com.talentai.dashboard.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class IndicateurPerformance {

    private Long totalOffresActives;

    private Long totalRecrutementsFinalises;

    private Long volumeCandidaturesMensuelles;

    public Double calculerTauxConversion() {

        if (volumeCandidaturesMensuelles == null
                || volumeCandidaturesMensuelles == 0) {
            return 0.0;
        }

        return (double) totalRecrutementsFinalises
                / volumeCandidaturesMensuelles * 100;
    }
}