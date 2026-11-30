package com.talentai.identity.mapper;

import com.talentai.identity.dto.EntrepriseRequest;
import com.talentai.identity.dto.EntrepriseResponse;
import com.talentai.identity.entity.Entreprise;

public class EntrepriseMapper {

    public static Entreprise toEntity(EntrepriseRequest request) {
        Entreprise entreprise = new Entreprise();
        entreprise.setNom(request.getNom().trim());
        entreprise.setDescription(request.getDescription());
        entreprise.setSecteurActivite(request.getSecteurActivite());
        entreprise.setSiteWeb(request.getSiteWeb());
        entreprise.setLogoUrl(request.getLogoUrl());
        entreprise.setNumeroRegistreCommerce(request.getNumeroRegistreCommerce());
        entreprise.setVerifiee(request.getVerifiee() != null ? request.getVerifiee() : false);
        return entreprise;
    }

    public static EntrepriseResponse toResponse(Entreprise entreprise) {
        if (entreprise == null) return null;
        
        return EntrepriseResponse.builder()
                .id(entreprise.getId())
                .nom(entreprise.getNom())
                .description(entreprise.getDescription())
                .secteurActivite(entreprise.getSecteurActivite())
                .siteWeb(entreprise.getSiteWeb())
                .logoUrl(entreprise.getLogoUrl())
                .numeroRegistreCommerce(entreprise.getNumeroRegistreCommerce())
                .verifiee(entreprise.getVerifiee())
                .recruteursCount(entreprise.getRecruteurs() != null ? (long) entreprise.getRecruteurs().size() : 0L)
                .build();
    }

    public static void updateEntity(Entreprise entreprise, EntrepriseRequest request) {
        if (request.getNom() != null) {
            entreprise.setNom(request.getNom().trim());
        }
        if (request.getDescription() != null) {
            entreprise.setDescription(request.getDescription());
        }
        if (request.getSecteurActivite() != null) {
            entreprise.setSecteurActivite(request.getSecteurActivite());
        }
        if (request.getSiteWeb() != null) {
            entreprise.setSiteWeb(request.getSiteWeb());
        }
        if (request.getLogoUrl() != null) {
            entreprise.setLogoUrl(request.getLogoUrl());
        }
        if (request.getNumeroRegistreCommerce() != null) {
            entreprise.setNumeroRegistreCommerce(request.getNumeroRegistreCommerce());
        }
        if (request.getVerifiee() != null) {
            entreprise.setVerifiee(request.getVerifiee());
        }
    }
}