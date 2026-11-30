package com.talentai.offer.dto.response;

import com.talentai.offer.entity.enums.CategorieCompetence;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CompetenceResponse {
    private UUID id;
    private String nom;
    private CategorieCompetence categorie;
    private String description;
    private Boolean estCompetenceTechnique;
    private Boolean validee;
    private List<UUID> utilisateurIds; // ✅ Liste des utilisateurs
    private Integer utilisateurCount; // ✅ Nombre d'utilisateurs
    private LocalDateTime dateCreation;
    private LocalDateTime dateModification;
}