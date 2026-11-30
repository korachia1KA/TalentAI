// src/main/java/com/talentai/notificationservice/listener/event/StatutCandidatureChangeEvent.java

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
public class StatutCandidatureChangeEvent {
    private UUID candidatureId;
    private UUID candidatId;
    private UUID recruteurId;
    private String ancienStatut;
    private String nouveauStatut;
    private LocalDateTime dateChangement;

    // ✅ AJOUTER CES CHAMPS
    private String candidatEmail;
    private String candidatPrenom;
}