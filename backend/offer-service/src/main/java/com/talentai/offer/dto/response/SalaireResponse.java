package com.talentai.offer.dto.response;

import com.talentai.offer.entity.enums.Devise;
import com.talentai.offer.entity.enums.PeriodiciteSalaire;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SalaireResponse {
    private Double montantMin;
    private Double montantMax;
    private Devise devise;
    private PeriodiciteSalaire periodicite;
    private Boolean negociable;
}