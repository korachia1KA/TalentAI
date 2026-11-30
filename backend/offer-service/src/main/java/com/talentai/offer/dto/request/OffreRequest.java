package com.talentai.offer.dto.request;

import com.talentai.offer.entity.enums.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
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
public class OffreRequest {

    @NotNull(message = "L'ID du recruteur est obligatoire.")
    private UUID recruteurId;

    @NotNull(message = "L'ID de l'entreprise est obligatoire.")
    private UUID entrepriseId;

    @NotBlank(message = "Le titre est obligatoire.")
    @Size(max = 200, message = "Le titre ne doit pas dépasser 200 caractères.")
    private String titre;

    @Size(max = 5000, message = "La description ne doit pas dépasser 5000 caractères.")
    private String description;

    @Valid
    private SalaireRequest salaire;

    @Future(message = "La date d'expiration doit être dans le futur.")
    private LocalDateTime dateExpiration;

    private Boolean urgente = false;

    @NotNull(message = "Le niveau d'expérience est obligatoire.")
    private NiveauExperience niveauExperience;

    @NotNull(message = "Le niveau d'études est obligatoire.")
    private NiveauEtude niveauEtude;

    @NotNull(message = "Le type de contrat est obligatoire.")
    private TypeContrat typeContrat;

    @NotNull(message = "Le mode de travail est obligatoire.")
    private ModeTravail modeTravail;

    @NotNull(message = "Le secteur d'activité est obligatoire.")
    private UUID secteurId;

    @NotNull(message = "La ville est obligatoire.")
    private UUID villeId;

    @NotEmpty(message = "Au moins une compétence est requise.")
    private List<CompetenceRequiseRequest> competences;
}