package com.talentai.offer.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OffreFavoriteRequest {

    @NotNull(message = "L'ID du candidat est obligatoire.")
    private UUID candidatId;

    @NotNull(message = "L'ID de l'offre est obligatoire.")
    private UUID offreId;

    private String noteCandidat;
}