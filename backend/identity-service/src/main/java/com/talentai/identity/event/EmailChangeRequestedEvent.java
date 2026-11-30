// src/main/java/com/talentai/identity/event/EmailChangeRequestedEvent.java
package com.talentai.identity.event;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmailChangeRequestedEvent {
    private UUID utilisateurId;
    private String email;          // ← Ancien email (source)
    private String prenom;
    private String newEmail;       // ← Nouvel email (cible)
    private String token;
    private String tokenUrl;
}