package com.talentai.notificationservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlageSilenceDTO {

    private UUID id;

    @NotBlank(message = "L'heure de début est obligatoire")
    @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Format attendu : HH:mm (ex 22:00)")
    private String heureDebut;

    @NotBlank(message = "L'heure de fin est obligatoire")
    @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Format attendu : HH:mm (ex 07:00)")
    private String heureFin;

    private String fuseauHoraire;

    private List<String> joursActifs;
}