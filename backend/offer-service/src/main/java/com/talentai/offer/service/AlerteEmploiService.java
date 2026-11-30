package com.talentai.offer.service;

import com.talentai.offer.dto.request.AlerteEmploiRequest;
import com.talentai.offer.dto.response.AlerteEmploiResponse;
import com.talentai.offer.entity.enums.TypeContrat;

import java.util.List;
import java.util.UUID;

public interface AlerteEmploiService {

    AlerteEmploiResponse createAlerte(AlerteEmploiRequest request);

    AlerteEmploiResponse updateAlerte(UUID id, AlerteEmploiRequest request);

    void deleteAlerte(UUID id);

    AlerteEmploiResponse getAlerteById(UUID id);

    List<AlerteEmploiResponse> getAllAlertes();

    List<AlerteEmploiResponse> getAlertesByCandidat(UUID candidatId);

    AlerteEmploiResponse activerAlerte(UUID id);

    AlerteEmploiResponse desactiverAlerte(UUID id);

    // Recherche avancée (optionnelle)
    List<AlerteEmploiResponse> searchAlertes(UUID candidatId, UUID villeId, UUID secteurId, TypeContrat typeContrat);
}