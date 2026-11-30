package com.talentai.applicationservice.event;

import com.talentai.applicationservice.entity.StatutCandidature;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Publie sur le topic "candidature.statut_change" a chaque changement de statut.
 * Consomme par : Notification Service (email au candidat), Dashboard Service (statistiques).
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StatutCandidatureChangeEvent {
    private UUID candidatureId;
    private UUID candidatId;
    private UUID recruteurId;

    private StatutCandidature ancienStatut;
    private StatutCandidature nouveauStatut;
    private LocalDateTime dateChangement;
    // ✅ AJOUTER CES CHAMPS (le frontend les envoie déjà)
    private String candidatEmail;
    private String candidatPrenom;
}
