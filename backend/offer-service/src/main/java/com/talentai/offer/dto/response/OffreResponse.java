package com.talentai.offer.dto.response;

import com.talentai.offer.entity.enums.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OffreResponse {
    private UUID id;
    private UUID recruteurId;
    private UUID entrepriseId;
    private String titre;
    private String description;
    private SalaireResponse salaire;
    private LocalDateTime dateCreation;
    private LocalDateTime dateExpiration;
    private StatutOffre statut;
    private Boolean urgente;
    private Integer nombreVues;
    private Integer nombreCandidatures;
    private NiveauExperience niveauExperience;
    private NiveauEtude niveauEtude;
    private TypeContrat typeContrat;
    private ModeTravail modeTravail;

    private SecteurActiviteResponse secteur;
    private VilleResponse ville;
    private List<CompetenceRequiseResponse> competences;
}