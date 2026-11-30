package com.talentai.offer.mapper;

import com.talentai.offer.dto.request.CompetenceRequest;
import com.talentai.offer.dto.response.CompetenceResponse;
import com.talentai.offer.entity.Competence;

public class CompetenceMapper {
    
    public static Competence toEntity(CompetenceRequest request) {
        Competence competence = new Competence();
        competence.setNom(request.getNom().trim().toLowerCase());
        competence.setCategorie(request.getCategorie());
        competence.setDescription(request.getDescription());
        competence.setEstCompetenceTechnique(request.getEstCompetenceTechnique());
        return competence;
    }

    public static CompetenceResponse toResponse(Competence competence) {
        return new CompetenceResponse(
            competence.getId(),
            competence.getNom(),
            competence.getCategorie(),
            competence.getDescription(),
            competence.getEstCompetenceTechnique(),
            competence.getValidee(),
            competence.getUtilisateurIds(),
            competence.getUtilisateurIds() != null ? competence.getUtilisateurIds().size() : 0,
            competence.getDateCreation(),
            competence.getDateModification()
        );
    }
    
    public static void updateEntity(Competence competence, CompetenceRequest request) {
        competence.setNom(request.getNom().trim().toLowerCase());
        competence.setCategorie(request.getCategorie());
        competence.setDescription(request.getDescription());
        competence.setEstCompetenceTechnique(request.getEstCompetenceTechnique());
    }
}