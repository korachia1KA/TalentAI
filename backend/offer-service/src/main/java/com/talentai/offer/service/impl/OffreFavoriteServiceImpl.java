package com.talentai.offer.service.impl;

import com.talentai.offer.dto.request.OffreFavoriteRequest;
import com.talentai.offer.dto.response.OffreFavoriteResponse;
import com.talentai.offer.entity.Offre;
import com.talentai.offer.entity.OffreFavorite;
import com.talentai.offer.exception.BadRequestException;
import com.talentai.offer.exception.DuplicateResourceException;
import com.talentai.offer.exception.ResourceNotFoundException;
import com.talentai.offer.mapper.OffreFavoriteMapper;
import com.talentai.offer.repository.OffreFavoriteRepository;
import com.talentai.offer.repository.OffreRepository;
import com.talentai.offer.service.OffreFavoriteService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class OffreFavoriteServiceImpl implements OffreFavoriteService {

    private final OffreFavoriteRepository favoriteRepository;
    private final OffreRepository offreRepository;

    @Override
    public OffreFavoriteResponse ajouterFavori(OffreFavoriteRequest request) {
        // Vérifier si l'offre existe
        Offre offre = offreRepository.findById(request.getOffreId())
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable."));

        // Vérifier si déjà en favori
        if (favoriteRepository.existsByCandidatIdAndOffreId(request.getCandidatId(), request.getOffreId())) {
            throw new DuplicateResourceException("Cette offre est déjà dans les favoris du candidat.");
        }

        OffreFavorite favorite = OffreFavoriteMapper.toEntity(request, offre);
        favorite.setDateAjout(LocalDateTime.now());

        favorite = favoriteRepository.save(favorite);
        return OffreFavoriteMapper.toResponse(favorite);
    }

    @Override
    public OffreFavoriteResponse modifierFavori(UUID id, OffreFavoriteRequest request) {
        OffreFavorite favorite = favoriteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Favori introuvable."));

        // Vérifier que le candidat est bien le propriétaire (optionnel)
        if (!favorite.getCandidatId().equals(request.getCandidatId())) {
            throw new BadRequestException("Vous ne pouvez pas modifier le favori d'un autre candidat.");
        }

        OffreFavoriteMapper.updateEntity(favorite, request);
        favorite = favoriteRepository.save(favorite);
        return OffreFavoriteMapper.toResponse(favorite);
    }

    @Override
    public void supprimerFavori(UUID id) {
        OffreFavorite favorite = favoriteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Favori introuvable."));
        favoriteRepository.delete(favorite);
    }

    @Override
    public void supprimerFavori(UUID candidatId, UUID offreId) {
        if (!favoriteRepository.existsByCandidatIdAndOffreId(candidatId, offreId)) {
            throw new BadRequestException("Ce favori n'existe pas.");
        }
        favoriteRepository.deleteByCandidatIdAndOffreId(candidatId, offreId);
    }

    @Override
    public OffreFavoriteResponse getFavoriById(UUID id) {
        OffreFavorite favorite = favoriteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Favori introuvable."));
        return OffreFavoriteMapper.toResponse(favorite);
    }

    @Override
    public List<OffreFavoriteResponse> getFavorisByCandidat(UUID candidatId) {
        return favoriteRepository.findByCandidatId(candidatId).stream()
                .map(OffreFavoriteMapper::toResponse)
                .toList();
    }

    @Override
    public boolean estFavori(UUID candidatId, UUID offreId) {
        return favoriteRepository.existsByCandidatIdAndOffreId(candidatId, offreId);
    }
}