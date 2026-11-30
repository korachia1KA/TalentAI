package com.talentai.offer.service;

import com.talentai.offer.dto.request.CompetenceRequest;
import com.talentai.offer.dto.response.CompetenceResponse;

import java.util.List;
import java.util.UUID;

public interface CompetenceService {

    CompetenceResponse createCompetence(CompetenceRequest request);

    CompetenceResponse updateCompetence(UUID id, CompetenceRequest request);

    void deleteCompetence(UUID id);

    CompetenceResponse getCompetenceById(UUID id);

    List<CompetenceResponse> getAllCompetences();

    List<CompetenceResponse> searchByNom(String nom);

    void validerCompetence(UUID id);

    List<CompetenceResponse> getCompetencesEnAttente();

    CompetenceResponse proposerCompetence(CompetenceRequest request);

    // ✅ Méthodes pour la relation ManyToMany
    List<CompetenceResponse> getCompetencesByUtilisateurId(UUID utilisateurId);

    CompetenceResponse addCompetenceToUser(UUID utilisateurId, CompetenceRequest request);

    void removeCompetenceFromUser(UUID utilisateurId, UUID competenceId);

    void removeAllCompetencesFromUser(UUID utilisateurId);
}