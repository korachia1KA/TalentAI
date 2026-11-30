package com.talentai.notificationservice.dto;

import com.talentai.notificationservice.entity.TypeNotification;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString
public class TemplateEmailDTO {
    private UUID id;
    private TypeNotification type;
    private String sujet;
    private String corpsHtml;
    private List<String> variablesRequises;
    private Boolean actif;
    private String langue;
}