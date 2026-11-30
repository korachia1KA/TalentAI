// src/main/java/com/talentai/applicationservice/event/EntretienPlanifieEvent.java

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
public class EntretienPlanifieEvent {
    private UUID entretienId;
    private UUID candidatureId;
    private UUID candidatId;
    private UUID recruteurId;
    private UUID offreId;
    private LocalDateTime dateHeure;
    private String offreTitre;
    private String candidatEmail;
    private String candidatPrenom;
}