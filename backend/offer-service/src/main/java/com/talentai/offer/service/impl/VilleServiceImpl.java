package com.talentai.offer.service.impl;


import com.talentai.offer.dto.request.VilleRequest;
import com.talentai.offer.dto.response.VilleResponse;
import com.talentai.offer.entity.Ville;
import com.talentai.offer.exception.BadRequestException;
import com.talentai.offer.exception.DuplicateResourceException;
import com.talentai.offer.exception.ResourceNotFoundException;
import com.talentai.offer.mapper.VilleMapper;
import com.talentai.offer.repository.VilleRepository;
import com.talentai.offer.service.VilleService;


import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;


@Service
@RequiredArgsConstructor
@Transactional
public class VilleServiceImpl implements VilleService {


    private final VilleRepository villeRepository;


    @Override
    public VilleResponse createVille(VilleRequest request) {


        request.setNom(request.getNom().trim());
        request.setPays(request.getPays().trim());

        if (villeRepository.existsByNomAndPays(
                request.getNom(),
                request.getPays())) {

            throw new DuplicateResourceException("Cette ville existe déjà.");
        }


        Ville ville = VilleMapper.toEntity(request);
        ville.setValidee(true);

        ville = villeRepository.save(ville);


        return VilleMapper.toResponse(ville);
    }



    @Override
    public VilleResponse updateVille(UUID id, VilleRequest request) {


        Ville ville = villeRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Ville introuvable.")
                );


        request.setNom(request.getNom().trim());
        request.setPays(request.getPays().trim());

        if ((!ville.getNom().equalsIgnoreCase(request.getNom())
                || !ville.getPays().equalsIgnoreCase(request.getPays()))
                && villeRepository.existsByNomAndPays(
                request.getNom(),
                request.getPays())) {

            throw new DuplicateResourceException("Cette ville existe déjà.");
        }


        VilleMapper.updateEntity(ville, request);


        ville = villeRepository.save(ville);


        return VilleMapper.toResponse(ville);
    }



    @Override
    public void deleteVille(UUID id) {


        Ville ville = villeRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Ville introuvable.")
                );


        villeRepository.delete(ville);

    }



    @Override
    public VilleResponse getVilleById(UUID id) {


        Ville ville = villeRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Ville introuvable.")
                );


        return VilleMapper.toResponse(ville);
    }



    @Override
    public List<VilleResponse> getAllVilles() {

        return villeRepository.findByValideeTrue()
                .stream()
                .map(VilleMapper::toResponse)
                .toList();
    }



    @Override
    public List<VilleResponse> searchByNom(String nom) {
        nom = nom.trim();

        return villeRepository.findByNomContainingIgnoreCaseAndValideeTrue(nom)
                .stream()
                .map(VilleMapper::toResponse)
                .toList();

    }

    @Override
    public VilleResponse proposerVille(VilleRequest request) {
        request.setNom(request.getNom().trim());
        request.setPays(request.getPays().trim());

        if (villeRepository.existsByNomAndPays(
                request.getNom(),
                request.getPays())) {

            throw new DuplicateResourceException("Cette ville existe déjà.");
        }

        Ville ville = VilleMapper.toEntity(request);
        ville.setValidee(false);
        ville = villeRepository.save(ville);
        return VilleMapper.toResponse(ville);
    }

    @Override
    public void validerVille(UUID id) {

        Ville ville = villeRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Ville introuvable."));

        if (Boolean.TRUE.equals(ville.getValidee())) {
            throw new BadRequestException("Cette ville est déjà validée.");
        }

        ville.setValidee(true);

        villeRepository.save(ville);
    }

    @Override
    public List<VilleResponse> getVillesEnAttente() {
        return villeRepository.findByValideeFalse()
                .stream()
                .map(VilleMapper::toResponse)
                .toList();
    }
}