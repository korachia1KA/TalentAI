package com.talentai.identity.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExperienceDTO {
    private UUID id;
    private String titre;
    private String entreprise;
    private String poste;
    private String lieu;
    private String typeEmploi;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private Boolean enCours;
    private String description;
    private String competencesAcquises;
    private Boolean estActif;
    private Integer ordreAffichage;
    private LocalDateTime dateCreation;
    private LocalDateTime dateModification;
    private UUID utilisateurId;
}