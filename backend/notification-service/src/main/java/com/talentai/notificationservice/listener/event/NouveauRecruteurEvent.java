// src/main/java/com/talentai/notificationservice/listener/event/NouveauRecruteurEvent.java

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
public class NouveauRecruteurEvent {
    private UUID recruteurId;
    private String nomRecruteur;
    private String emailRecruteur;
    private String entreprise;
    private LocalDateTime dateInscription;
}