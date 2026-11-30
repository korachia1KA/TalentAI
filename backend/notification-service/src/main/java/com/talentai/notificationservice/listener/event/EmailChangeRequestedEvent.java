// src/main/java/com/talentai/notificationservice/listener/event/EmailChangeRequestedEvent.java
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
public class EmailChangeRequestedEvent {
    private UUID utilisateurId;
    private String email;
    private String prenom;
    private String newEmail;
    private String token;
    private String tokenUrl;
}