package com.talentai.offer.service;

import com.talentai.offer.dto.VueOffreStatistiqueDTO;
import com.talentai.offer.dto.VisiteurDTO;
import com.talentai.offer.dto.request.OffreRequest;
import com.talentai.offer.dto.response.OffreResponse;
import com.talentai.offer.dto.response.OffreVersionResponse;
import com.talentai.offer.entity.enums.StatutOffre;

import java.util.List;
import java.util.UUID;

public interface OffreService {

    OffreResponse createOffre(OffreRequest request);
    OffreResponse updateOffre(UUID id, OffreRequest request);
    OffreResponse getOffreById(UUID id);
    OffreResponse consulterOffre(UUID offreId, UUID utilisateurId);
    void deleteOffre(UUID id);
    List<OffreResponse> getAllOffres();

    OffreResponse activerOffre(UUID id);
    OffreResponse suspendreOffre(UUID id);
    OffreResponse expirerOffre(UUID id);

    List<OffreResponse> searchOffres(String titre, UUID villeId, UUID secteurId,
                                     UUID competenceId, UUID entrepriseId, StatutOffre statut);
    List<OffreResponse> getOffresByStatut(StatutOffre statut);
    List<OffreResponse> getOffresActives();
    List<OffreVersionResponse> getVersions(UUID offreId);
    List<VueOffreStatistiqueDTO> getVuesStatistiquesByRecruteur(UUID recruteurId);

    // ✅ NOUVEAU
    List<VisiteurDTO> getVisiteursByOffre(UUID offreId);
}