// src/main/java/com/talentai/ai/analysis/event/AIAnalysisCompletedEvent.java
package com.talentai.ai.analysis.event;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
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
    private String niveau;  // HIGH, MEDIUM, LOW
}