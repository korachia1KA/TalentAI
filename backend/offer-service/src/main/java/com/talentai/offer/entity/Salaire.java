package com.talentai.offer.entity;

import com.talentai.offer.entity.enums.Devise;
import com.talentai.offer.entity.enums.PeriodiciteSalaire;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Salaire {
    private Double montantMin;

    private Double montantMax;

    @Enumerated(EnumType.STRING)
    private Devise devise;

    @Enumerated(EnumType.STRING)
    private PeriodiciteSalaire periodicite;

    private Boolean negociable;
}