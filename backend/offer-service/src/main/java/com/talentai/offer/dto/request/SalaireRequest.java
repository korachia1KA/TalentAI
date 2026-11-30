package com.talentai.offer.dto.request;

import com.talentai.offer.entity.enums.Devise;
import com.talentai.offer.entity.enums.PeriodiciteSalaire;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SalaireRequest {

    @NotNull(message = "Le montant minimum est obligatoire.")
    @Positive(message = "Le montant minimum doit être positif.")
    private Double montantMin;

    @NotNull(message = "Le montant maximum est obligatoire.")
    @Positive(message = "Le montant maximum doit être positif.")
    private Double montantMax;

    @NotNull(message = "La devise est obligatoire.")
    private Devise devise;

    @NotNull(message = "La périodicité est obligatoire.")
    private PeriodiciteSalaire periodicite;

    private Boolean negociable;
}