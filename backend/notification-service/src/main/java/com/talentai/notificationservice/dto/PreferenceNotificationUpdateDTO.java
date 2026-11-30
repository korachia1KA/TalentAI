package com.talentai.notificationservice.dto;

import com.talentai.notificationservice.entity.TypeNotification;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PreferenceNotificationUpdateDTO {

    @NotNull(message = "Le type de notification est obligatoire")
    private TypeNotification type;

    @NotNull(message = "canalEmailActif est obligatoire")
    private Boolean canalEmailActif;

    @NotNull(message = "canalInAppActif est obligatoire")
    private Boolean canalInAppActif;
}
