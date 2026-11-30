package com.talentai.notificationservice.dto;

import com.talentai.notificationservice.entity.TypeNotification;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Map;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationRequestDTO {

    @NotNull(message = "L'identifiant du destinataire est obligatoire")
    private UUID destinataireId;

    @NotNull(message = "L'email du destinataire est obligatoire")
    private String destinataireEmail;

    @NotNull(message = "Le type de notification est obligatoire")
    private TypeNotification type;

    /** Variables injectees dans le template (ex : {"prenom": "Yassine", "poste": "Dev Java"}) */
    private Map<String, Object> contexte;
}
