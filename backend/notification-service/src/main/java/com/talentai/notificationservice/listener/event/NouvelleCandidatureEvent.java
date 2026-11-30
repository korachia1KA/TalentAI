// src/main/java/com/talentai/notificationservice/listener/event/NouvelleCandidatureEvent.java

package com.talentai.notificationservice.listener.event;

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