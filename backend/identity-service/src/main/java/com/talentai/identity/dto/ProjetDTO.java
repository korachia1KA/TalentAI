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
public class ProjetDTO {
    private UUID id;
    private String titre;
    private String description;
    private String role;
    private String statut;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private Boolean enCours;
    private String urlProjet;
    private String urlRepo;
    private String imagePrincipale;
    private String technologiePrincipale;
    private String technologies;
    private String competencesAcquises;
    private Boolean estActif;
    private Integer ordreAffichage;
    private LocalDateTime dateCreation;
    private LocalDateTime dateModification;
    private UUID utilisateurId;
}