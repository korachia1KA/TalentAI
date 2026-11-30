package com.talentai.offer.mapper;

import com.talentai.offer.dto.request.VilleRequest;
import com.talentai.offer.dto.response.VilleResponse;
import com.talentai.offer.entity.Ville;

public class VilleMapper {


    public static Ville toEntity(VilleRequest request) {

        Ville ville = new Ville();

        ville.setNom(request.getNom());
        ville.setPays(request.getPays());
        ville.setActif(request.getActif());

        return ville;
    }


    public static VilleResponse toResponse(Ville ville) {

        return new VilleResponse(
                ville.getId(),
                ville.getNom(),
                ville.getPays(),
                ville.getActif(),
                ville.getValidee()
        );
    }


    public static void updateEntity(Ville ville, VilleRequest request) {

        ville.setNom(request.getNom());
        ville.setPays(request.getPays());
        ville.setActif(request.getActif());
    }
}