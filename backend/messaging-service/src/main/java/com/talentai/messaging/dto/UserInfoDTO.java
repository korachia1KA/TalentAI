package com.talentai.messaging.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserInfoDTO {
    private UUID id;
    private String email;
    private String nom;
    private String prenom;
    private String photoProfilUrl;
    private UUID photoProfilFileId;  // ✅ AJOUTER CE CHAMP
    private String role;
    private String telephone;
    private Boolean estActif;
}