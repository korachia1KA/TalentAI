package com.talentai.notificationservice.dto;

import com.talentai.notificationservice.entity.StatutNotification;
import com.talentai.notificationservice.entity.TypeNotification;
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
public class NotificationDTO {
    private UUID id;
    private TypeNotification type;
    private String sujet;
    private String contenuRendu;  // ✅ AJOUTER CE CHAMP
    private StatutNotification statut;
    private LocalDateTime dateCreation;
    private LocalDateTime dateEnvoi;
}
