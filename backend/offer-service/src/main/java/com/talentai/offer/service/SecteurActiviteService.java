package com.talentai.offer.service;

import com.talentai.offer.dto.request.SecteurActiviteRequest;
import com.talentai.offer.dto.response.SecteurActiviteResponse;

import java.util.List;
import java.util.UUID;

public interface SecteurActiviteService {

    SecteurActiviteResponse createSecteurActivite(SecteurActiviteRequest request);

    SecteurActiviteResponse updateSecteurActivite(UUID id, SecteurActiviteRequest request);

    void deleteSecteurActivite(UUID id);

    SecteurActiviteResponse getSecteurActiviteById(UUID id);

    List<SecteurActiviteResponse> getAllSecteursActivite();

    List<SecteurActiviteResponse> searchByNom(String nom);

    SecteurActiviteResponse proposerSecteur(SecteurActiviteRequest request);
    void validerSecteur(UUID id);
    List<SecteurActiviteResponse> getSecteursEnAttente();
}