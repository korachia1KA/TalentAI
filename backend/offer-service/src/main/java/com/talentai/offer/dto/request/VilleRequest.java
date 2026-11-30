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
public class VilleRequest {

    @NotBlank(message = "Le nom de la ville est obligatoire.")
    @Size(max = 100, message = "Le nom ne doit pas dépasser 100 caractères.")
    private String nom;

    @NotBlank(message = "Le pays est obligatoire.")
    @Size(max = 100, message = "Le pays ne doit pas dépasser 100 caractères.")
    private String pays;

    private Boolean actif;
}