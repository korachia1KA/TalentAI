package com.talentai.offer.mapper;

import com.talentai.offer.dto.request.AlerteEmploiRequest;
import com.talentai.offer.dto.response.AlerteEmploiResponse;
import com.talentai.offer.entity.AlerteEmploi;
import com.talentai.offer.entity.SecteurActivite;
import com.talentai.offer.entity.Ville;

public class AlerteEmploiMapper {

    public static AlerteEmploi toEntity(AlerteEmploiRequest request, Ville ville, SecteurActivite secteur) {
        AlerteEmploi alerte = new AlerteEmploi();
        alerte.setCandidatId(request.getCandidatId());
        alerte.setMotsClesRecherches(request.getMotsClesRecherches());
        alerte.setVille(ville);
        alerte.setSecteur(secteur);
        alerte.setTypeContrat(request.getTypeContrat());
        alerte.setFrequence(request.getFrequence());
        alerte.setActif(request.getActif() != null ? request.getActif() : true);
        return alerte;
    }

    public static AlerteEmploiResponse toResponse(AlerteEmploi alerte) {
        if (alerte == null) return null;
        return new AlerteEmploiResponse(
                alerte.getId(),
                alerte.getCandidatId(),
                alerte.getMotsClesRecherches(),
                alerte.getVille() != null ? VilleMapper.toResponse(alerte.getVille()) : null,
                alerte.getSecteur() != null ? SecteurActiviteMapper.toResponse(alerte.getSecteur()) : null,
                alerte.getTypeContrat(),
                alerte.getFrequence(),
                alerte.getActif(),
                alerte.getDerniereNotification()
        );
    }

    public static void updateEntity(AlerteEmploi alerte, AlerteEmploiRequest request, Ville ville, SecteurActivite secteur) {
        alerte.setMotsClesRecherches(request.getMotsClesRecherches());
        alerte.setVille(ville);
        alerte.setSecteur(secteur);
        alerte.setTypeContrat(request.getTypeContrat());
        alerte.setFrequence(request.getFrequence());
        if (request.getActif() != null) {
            alerte.setActif(request.getActif());
        }
    }
}