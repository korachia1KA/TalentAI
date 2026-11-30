package com.talentai.applicationservice.dto;

import com.talentai.applicationservice.entity.StatutCandidature;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CandidatureDTO {

    private UUID id;
    private UUID candidatId;
    private UUID offreId;
    private StatutCandidature statut;
    private Double scoreTechnique; // null si l'analyse IA n'est pas encore disponible
    private LocalDateTime dateSoumission;
    private LocalDateTime dateDerniereModification;

    // ✅ AJOUTER CES CHAMPS (le frontend les envoie déjà)
    private String candidatEmail;
    private String candidatPrenom;
}
