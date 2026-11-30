package com.talentai.notificationservice.listener.event;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PasswordResetRequestedEvent {
    private UUID utilisateurId;
    private String email;
    private String prenom;
    private String token;
    private String tokenUrl;
}