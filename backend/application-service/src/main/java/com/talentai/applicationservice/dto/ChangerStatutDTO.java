package com.talentai.applicationservice.dto;

import com.talentai.applicationservice.entity.StatutCandidature;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChangerStatutDTO {

    @NotNull(message = "Le nouveau statut est obligatoire")
    private StatutCandidature nouveauStatut;
    // ✅ AJOUTER CES CHAMPS (le frontend les envoie déjà)
    private String candidatEmail;
    private String candidatPrenom;
}
