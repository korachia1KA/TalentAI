package com.talentai.offer.service;

import com.talentai.offer.dto.request.OffreFavoriteRequest;
import com.talentai.offer.dto.response.OffreFavoriteResponse;

import java.util.List;
import java.util.UUID;

public interface OffreFavoriteService {

    OffreFavoriteResponse ajouterFavori(OffreFavoriteRequest request);

    OffreFavoriteResponse modifierFavori(UUID id, OffreFavoriteRequest request);

    void supprimerFavori(UUID id);

    void supprimerFavori(UUID candidatId, UUID offreId);

    OffreFavoriteResponse getFavoriById(UUID id);

    List<OffreFavoriteResponse> getFavorisByCandidat(UUID candidatId);

    boolean estFavori(UUID candidatId, UUID offreId);
}