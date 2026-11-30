package com.talentai.offer.service;

import com.talentai.offer.dto.request.VilleRequest;
import com.talentai.offer.dto.response.VilleResponse;

import java.util.List;
import java.util.UUID;


public interface VilleService {

    VilleResponse createVille(VilleRequest request);

    VilleResponse updateVille(UUID id, VilleRequest request);

    void deleteVille(UUID id);

    VilleResponse getVilleById(UUID id);

    List<VilleResponse> getAllVilles();

    List<VilleResponse> searchByNom(String nom);

    VilleResponse proposerVille(VilleRequest request);

    void validerVille(UUID id);

    List<VilleResponse> getVillesEnAttente();
}