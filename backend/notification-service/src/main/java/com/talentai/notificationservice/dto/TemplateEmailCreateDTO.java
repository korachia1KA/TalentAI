package com.talentai.notificationservice.dto;

import com.talentai.notificationservice.entity.TypeNotification;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString
public class TemplateEmailCreateDTO {

    @NotNull(message = "Le type de notification est obligatoire")
    private TypeNotification type;

    @NotBlank(message = "Le sujet est obligatoire")
    private String sujet;

    @NotBlank(message = "Le corps HTML est obligatoire")
    private String corpsHtml;

    private List<String> variablesRequises;

    private String langue;
}