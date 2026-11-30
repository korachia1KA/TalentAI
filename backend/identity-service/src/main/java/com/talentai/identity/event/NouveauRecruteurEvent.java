// src/main/java/com/talentai/identity/event/NouveauRecruteurEvent.java

package com.talentai.identity.event;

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
public class NouveauRecruteurEvent {
    private UUID recruteurId;
    private String nomRecruteur;
    private String emailRecruteur;
    private String entreprise;
    private LocalDateTime dateInscription;
}