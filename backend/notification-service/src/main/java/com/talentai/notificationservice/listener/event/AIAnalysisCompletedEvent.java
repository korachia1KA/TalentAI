// src/main/java/com/talentai/notificationservice/listener/event/AIAnalysisCompletedEvent.java

package com.talentai.notificationservice.listener.event;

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
public class AIAnalysisCompletedEvent {
    private UUID candidatureId;
    private UUID recruteurId;
    private String recruteurEmail;
    private String recruteurPrenom;
    private UUID candidatId;
    private String candidatPrenom;
    private String candidatNom;
    private UUID offreId;
    private String offreTitre;
    private Double score;
    private String niveau;
}