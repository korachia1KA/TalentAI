package com.talentai.offer.mapper;

import com.talentai.offer.dto.request.OffreFavoriteRequest;
import com.talentai.offer.dto.response.OffreFavoriteResponse;
import com.talentai.offer.entity.Offre;
import com.talentai.offer.entity.OffreFavorite;

public class OffreFavoriteMapper {

    public static OffreFavorite toEntity(OffreFavoriteRequest request, Offre offre) {
        OffreFavorite favorite = new OffreFavorite();
        favorite.setCandidatId(request.getCandidatId());
        favorite.setOffre(offre);
        favorite.setNoteCandidat(request.getNoteCandidat());
        // dateAjout sera définie dans le service
        return favorite;
    }

    public static OffreFavoriteResponse toResponse(OffreFavorite favorite) {
        if (favorite == null) return null;
        return new OffreFavoriteResponse(
                favorite.getId(),
                favorite.getCandidatId(),
                OffreMapper.toResponse(favorite.getOffre()),
                favorite.getDateAjout(),
                favorite.getNoteCandidat()
        );
    }

    public static void updateEntity(OffreFavorite favorite, OffreFavoriteRequest request) {
        // On peut mettre à jour uniquement la note (le reste est figé)
        favorite.setNoteCandidat(request.getNoteCandidat());
    }
}