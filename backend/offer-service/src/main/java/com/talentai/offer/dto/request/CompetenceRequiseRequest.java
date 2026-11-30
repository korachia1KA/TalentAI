package com.talentai.offer.dto.request;

import com.talentai.offer.entity.enums.NiveauMaitrise;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CompetenceRequiseRequest {

    @NotNull(message = "L'ID de la compétence est obligatoire.")
    private UUID competenceId;

    @NotNull(message = "Le niveau requis est obligatoire.")
    private NiveauMaitrise niveauRequis;

    private Boolean obligatoire = true;

    @Min(value = 1, message = "Le poids dans le matching doit être au moins 1.")
    private Integer poidsDansMatching = 1;
}