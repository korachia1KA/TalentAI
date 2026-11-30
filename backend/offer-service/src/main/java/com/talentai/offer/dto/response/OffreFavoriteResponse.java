package com.talentai.offer.dto.response;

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
public class OffreFavoriteResponse {

    private UUID id;
    private UUID candidatId;
    private OffreResponse offre; // Détails complets de l'offre
    private LocalDateTime dateAjout;
    private String noteCandidat;
}