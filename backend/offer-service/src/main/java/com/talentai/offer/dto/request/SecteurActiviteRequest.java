package com.talentai.offer.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SecteurActiviteRequest {

    @NotBlank(message = "Le nom du secteur est obligatoire.")
    @Size(max = 100, message = "Le nom ne doit pas dépasser 100 caractères.")
    private String nom;

    @Size(max = 500, message = "La description ne doit pas dépasser 500 caractères.")
    private String description;

    private Boolean actif;

}