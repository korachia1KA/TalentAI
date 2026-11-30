package com.talentai.offer.mapper;

import com.talentai.offer.dto.request.SecteurActiviteRequest;
import com.talentai.offer.dto.response.SecteurActiviteResponse;
import com.talentai.offer.entity.SecteurActivite;

public class SecteurActiviteMapper {

    public static SecteurActivite toEntity(SecteurActiviteRequest request) {

        SecteurActivite secteur = new SecteurActivite();

        secteur.setNom(request.getNom());
        secteur.setDescription(request.getDescription());
        secteur.setActif(request.getActif());

        return secteur;
    }

    public static SecteurActiviteResponse toResponse(SecteurActivite secteur) {

        return new SecteurActiviteResponse(
                secteur.getId(),
                secteur.getNom(),
                secteur.getDescription(),
                secteur.getActif(),
                secteur.getValidee()
        );
    }

    public static void updateEntity(SecteurActivite secteur, SecteurActiviteRequest request) {

        secteur.setNom(request.getNom());
        secteur.setDescription(request.getDescription());
        secteur.setActif(request.getActif());
    }

}
