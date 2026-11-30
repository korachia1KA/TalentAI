package com.talentai.offer.mapper;

import com.talentai.offer.dto.request.CompetenceRequiseRequest;
import com.talentai.offer.dto.request.OffreRequest;
import com.talentai.offer.dto.request.SalaireRequest;
import com.talentai.offer.dto.response.*;
import com.talentai.offer.entity.*;
import org.springframework.stereotype.Component;


public class OffreMapper {

    public static Offre toEntity(OffreRequest request, SecteurActivite secteur, Ville ville) {
        Offre offre = new Offre();
        offre.setRecruteurId(request.getRecruteurId());
        offre.setEntrepriseId(request.getEntrepriseId());
        offre.setTitre(request.getTitre().trim());
        offre.setDescription(request.getDescription());
        offre.setSalaire(toSalaireEntity(request.getSalaire()));
        offre.setDateExpiration(request.getDateExpiration());
        offre.setUrgente(request.getUrgente());
        offre.setNiveauExperience(request.getNiveauExperience());
        offre.setNiveauEtude(request.getNiveauEtude());
        offre.setTypeContrat(request.getTypeContrat());
        offre.setModeTravail(request.getModeTravail());
        offre.setSecteur(secteur);
        offre.setVille(ville);
        return offre;
    }

    public static  Salaire toSalaireEntity(SalaireRequest request) {
        if (request == null) return null;
        return new Salaire(
                request.getMontantMin(),
                request.getMontantMax(),
                request.getDevise(),
                request.getPeriodicite(),
                request.getNegociable()
        );
    }

    public static OffreCompetenceRequise toCompetenceRequiseEntity(CompetenceRequiseRequest request, Offre offre, Competence competence) {
        OffreCompetenceRequise ocr = new OffreCompetenceRequise();
        ocr.setOffre(offre);
        ocr.setCompetence(competence);
        ocr.setNiveauRequis(request.getNiveauRequis());
        ocr.setObligatoire(request.getObligatoire());
        ocr.setPoidsDansMatching(request.getPoidsDansMatching());
        return ocr;
    }

    public static OffreResponse toResponse(Offre offre) {
        if (offre == null) return null;

        OffreResponse response = new OffreResponse();
        response.setId(offre.getId());
        response.setRecruteurId(offre.getRecruteurId());
        response.setEntrepriseId(offre.getEntrepriseId());
        response.setTitre(offre.getTitre());
        response.setDescription(offre.getDescription());
        response.setSalaire(toSalaireResponse(offre.getSalaire()));
        response.setDateCreation(offre.getDateCreation());
        response.setDateExpiration(offre.getDateExpiration());
        response.setStatut(offre.getStatut());
        response.setUrgente(offre.getUrgente());
        response.setNombreVues(offre.getNombreVues());
        response.setNombreCandidatures(offre.getNombreCandidatures());
        response.setNiveauExperience(offre.getNiveauExperience());
        response.setNiveauEtude(offre.getNiveauEtude());
        response.setTypeContrat(offre.getTypeContrat());
        response.setModeTravail(offre.getModeTravail());

        if (offre.getSecteur() != null) {
            response.setSecteur(SecteurActiviteMapper.toResponse(offre.getSecteur()));
        }
        if (offre.getVille() != null) {
            response.setVille(VilleMapper.toResponse(offre.getVille()));
        }

        if (offre.getCompetences() != null) {
            response.setCompetences(offre.getCompetences().stream()
                    .map(OffreMapper::toCompetenceRequiseResponse)
                    .toList());
        }

        return response;
    }

    public static SalaireResponse toSalaireResponse(Salaire salaire) {
        if (salaire == null) return null;
        return new SalaireResponse(
                salaire.getMontantMin(),
                salaire.getMontantMax(),
                salaire.getDevise(),
                salaire.getPeriodicite(),
                salaire.getNegociable()
        );
    }

    public static CompetenceRequiseResponse toCompetenceRequiseResponse(OffreCompetenceRequise ocr) {
        CompetenceRequiseResponse resp = new CompetenceRequiseResponse();
        resp.setId(ocr.getId());
        resp.setCompetence(CompetenceMapper.toResponse(ocr.getCompetence()));
        resp.setNiveauRequis(ocr.getNiveauRequis());
        resp.setObligatoire(ocr.getObligatoire());
        resp.setPoidsDansMatching(ocr.getPoidsDansMatching());
        return resp;
    }

    public static void updateEntity(Offre offre, OffreRequest request, SecteurActivite secteur, Ville ville) {
        offre.setTitre(request.getTitre().trim());
        offre.setDescription(request.getDescription());
        offre.setSalaire(toSalaireEntity(request.getSalaire()));
        offre.setDateExpiration(request.getDateExpiration());
        offre.setUrgente(request.getUrgente());
        offre.setNiveauExperience(request.getNiveauExperience());
        offre.setNiveauEtude(request.getNiveauEtude());
        offre.setTypeContrat(request.getTypeContrat());
        offre.setModeTravail(request.getModeTravail());
        offre.setSecteur(secteur);
        offre.setVille(ville);
    }
}