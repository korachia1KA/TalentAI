package com.talentai.applicationservice.dto.offer;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import java.util.UUID;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)   // ← à ajouter
public class OffreMLResponse {

    private UUID id;
    private String titre;
    private String description;
    private String niveauExperience;
    private String niveauEtude;
}