package com.talentai.messaging.event;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserInfoEvent {
    private UUID userId;
    private String email;
    private String nom;
    private String prenom;
    private String photoProfilUrl;
    private String role;
}