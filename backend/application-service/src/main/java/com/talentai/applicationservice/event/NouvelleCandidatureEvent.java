// src/main/java/com/talentai/applicationservice/event/NouvelleCandidatureEvent.java

package com.talentai.applicationservice.event;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NouvelleCandidatureEvent {
    private UUID candidatureId;
    private UUID candidatId;
    private UUID offreId;
    private UUID cvId;
    private UUID lettreMotivationId;
    private LocalDateTime dateSoumission;

    // ✅ INFOS CANDIDAT
    private String candidatEmail;
    private String candidatPrenom;
    private String candidatNom;

    // ✅ INFOS RECRUTEUR
    private UUID recruteurId;
    private String recruteurEmail;
    private String recruteurPrenom;

    // ✅ INFOS OFFRE
    private String offreTitre;
}