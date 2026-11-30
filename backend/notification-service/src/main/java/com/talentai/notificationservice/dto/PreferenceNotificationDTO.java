package com.talentai.notificationservice.dto;

import com.talentai.notificationservice.entity.TypeNotification;
import jakarta.validation.constraints.NotNull;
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
public class PreferenceNotificationDTO {
    private UUID id;
    private TypeNotification type;
    private Boolean canalEmailActif;
    private Boolean canalInAppActif;
}
