package com.talentai.offer.service.impl;

import com.talentai.offer.dto.request.SecteurActiviteRequest;
import com.talentai.offer.dto.response.SecteurActiviteResponse;
import com.talentai.offer.entity.SecteurActivite;
import com.talentai.offer.exception.BadRequestException;
import com.talentai.offer.exception.DuplicateResourceException;
import com.talentai.offer.exception.ResourceNotFoundException;
import com.talentai.offer.mapper.SecteurActiviteMapper;
import com.talentai.offer.repository.SecteurActiviteRepository;
import com.talentai.offer.service.SecteurActiviteService;


import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class SecteurActiviteServiceImpl implements SecteurActiviteService {

    private final SecteurActiviteRepository secteurActiviteRepository;

    @Override
    public SecteurActiviteResponse createSecteurActivite(SecteurActiviteRequest request) {

        request.setNom(request.getNom().trim());
        if (secteurActiviteRepository.existsByNom(request.getNom())) {
            throw new DuplicateResourceException("Ce secteur d'activité existe déjà.");
        }

        SecteurActivite secteur = SecteurActiviteMapper.toEntity(request);
        secteur.setValidee(true);

        secteur = secteurActiviteRepository.save(secteur);

        return SecteurActiviteMapper.toResponse(secteur);
    }

    @Override
    public SecteurActiviteResponse updateSecteurActivite(UUID id, SecteurActiviteRequest request) {

        request.setNom(request.getNom().trim());
        SecteurActivite secteur = secteurActiviteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Secteur d'activité introuvable."));

        if (!secteur.getNom().equals(request.getNom())
                && secteurActiviteRepository.existsByNom(request.getNom())) {
            throw new DuplicateResourceException("Un secteur d'activité avec ce nom existe déjà.");
        }

        SecteurActiviteMapper.updateEntity(secteur, request);

        secteur = secteurActiviteRepository.save(secteur);

        return SecteurActiviteMapper.toResponse(secteur);
    }

    @Override
    public void deleteSecteurActivite(UUID id) {

        SecteurActivite secteur = secteurActiviteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Secteur d'activité introuvable."));

        secteurActiviteRepository.delete(secteur);
    }

    @Override
    public SecteurActiviteResponse getSecteurActiviteById(UUID id) {

        SecteurActivite secteur = secteurActiviteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Secteur d'activité introuvable."));

        return SecteurActiviteMapper.toResponse(secteur);
    }

    @Override
    public List<SecteurActiviteResponse> getAllSecteursActivite() {

        return secteurActiviteRepository.findByValideeTrue()
                .stream()
                .map(SecteurActiviteMapper::toResponse)
                .toList();
    }

    @Override
    public List<SecteurActiviteResponse> searchByNom(String nom) {

        nom = nom.trim();
        return secteurActiviteRepository.findByNomContainingIgnoreCaseAndValideeTrue(nom)
                .stream()
                .map(SecteurActiviteMapper::toResponse)
                .toList();
    }

    @Override
    public SecteurActiviteResponse proposerSecteur(SecteurActiviteRequest request) {
        if (secteurActiviteRepository.existsByNom(request.getNom())) {
            throw new DuplicateResourceException("Ce secteur d'activité existe déjà.");
        }
        SecteurActivite secteur = SecteurActiviteMapper.toEntity(request);
        secteur.setValidee(false);
        secteur = secteurActiviteRepository.save(secteur);
        return SecteurActiviteMapper.toResponse(secteur);
    }

    @Override
    public void validerSecteur(UUID id) {

        SecteurActivite secteur = secteurActiviteRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Secteur d'activité introuvable."));

        if (Boolean.TRUE.equals(secteur.getValidee())) {
            throw new BadRequestException("Ce secteur est déjà validé.");
        }

        secteur.setValidee(true);

        secteurActiviteRepository.save(secteur);
    }

    @Override
    public List<SecteurActiviteResponse> getSecteursEnAttente() {
        return secteurActiviteRepository.findByValideeFalse()
                .stream()
                .map(SecteurActiviteMapper::toResponse)
                .toList();
    }
}