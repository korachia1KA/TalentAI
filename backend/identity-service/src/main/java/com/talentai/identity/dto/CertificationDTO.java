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
public class CertificationDTO {
    private UUID id;
    private String nom;
    private String organisme;
    private LocalDate dateObtention;
    private LocalDate dateExpiration;
    private String urlCredential;
    private String identifiantCredential;
    private String description;
    private Boolean estActif;
    private Integer ordreAffichage;
    private LocalDateTime dateCreation;
    private LocalDateTime dateModification;
    private UUID utilisateurId;
}