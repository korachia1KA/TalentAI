package com.talentai.offer.dto.request;

import com.talentai.offer.entity.enums.FrequenceAlerte;
import com.talentai.offer.entity.enums.TypeContrat;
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
public class AlerteEmploiRequest {

    @NotNull(message = "L'ID du candidat est obligatoire.")
    private UUID candidatId;

    private String motsClesRecherches;

    private UUID villeId;

    private UUID secteurId;

    private TypeContrat typeContrat;

    @NotNull(message = "La fréquence de l'alerte est obligatoire.")
    private FrequenceAlerte frequence;

    private Boolean actif = true; // par défaut active
}