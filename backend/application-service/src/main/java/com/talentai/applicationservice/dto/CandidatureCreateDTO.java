// src/main/java/com/talentai/applicationservice/dto/CandidatureCreateDTO.java

package com.talentai.applicationservice.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CandidatureCreateDTO {

    @NotNull(message = "L'identifiant de l'offre est obligatoire")
    private UUID offreId;

    @NotNull(message = "L'identifiant du CV est obligatoire")
    private UUID cvId;

    private UUID lettreMotivationId;

    // ✅ INFOS CANDIDAT (envoyés par le frontend)
    private String candidatEmail;
    private String candidatPrenom;
    private String candidatNom;

    // ✅ INFOS RECRUTEUR (envoyés par le frontend)
    private UUID recruteurId;
    private String recruteurEmail;
    private String recruteurPrenom;

    // ✅ INFOS OFFRE (envoyés par le frontend)
    private String offreTitre;
}