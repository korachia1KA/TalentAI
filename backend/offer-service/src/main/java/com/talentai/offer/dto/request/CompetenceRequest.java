package com.talentai.offer.dto.request;

import com.talentai.offer.entity.enums.CategorieCompetence;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CompetenceRequest {
    
    @NotBlank(message = "Le nom de la compétence est obligatoire.")
    @Size(max = 100, message = "Le nom ne doit pas dépasser 100 caractères.")
    private String nom;

    @NotNull(message = "La catégorie est obligatoire.")
    private CategorieCompetence categorie;

    @Size(max = 500, message = "La description ne doit pas dépasser 500 caractères.")
    private String description;

    @NotNull(message = "Le type de compétence est obligatoire.")
    private Boolean estCompetenceTechnique;

    // ✅ NOUVEAU : ID de l'utilisateur
    private UUID utilisateurId;
}