package com.talentai.offer.service.impl;

import com.talentai.offer.dto.request.AlerteEmploiRequest;
import com.talentai.offer.dto.response.AlerteEmploiResponse;
import com.talentai.offer.entity.AlerteEmploi;
import com.talentai.offer.entity.SecteurActivite;
import com.talentai.offer.entity.Ville;
import com.talentai.offer.entity.enums.TypeContrat;
import com.talentai.offer.exception.ResourceNotFoundException;
import com.talentai.offer.mapper.AlerteEmploiMapper;
import com.talentai.offer.repository.AlerteEmploiRepository;
import com.talentai.offer.repository.SecteurActiviteRepository;
import com.talentai.offer.repository.VilleRepository;
import com.talentai.offer.service.AlerteEmploiService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class AlerteEmploiServiceImpl implements AlerteEmploiService {

    private final AlerteEmploiRepository alerteRepository;
    private final VilleRepository villeRepository;
    private final SecteurActiviteRepository secteurRepository;

    @Override
    public AlerteEmploiResponse createAlerte(AlerteEmploiRequest request) {
        Ville ville = null;
        if (request.getVilleId() != null) {
            ville = villeRepository.findById(request.getVilleId())
                    .orElseThrow(() -> new ResourceNotFoundException("Ville introuvable."));
        }
        SecteurActivite secteur = null;
        if (request.getSecteurId() != null) {
            secteur = secteurRepository.findById(request.getSecteurId())
                    .orElseThrow(() -> new ResourceNotFoundException("Secteur d'activité introuvable."));
        }

        AlerteEmploi alerte = AlerteEmploiMapper.toEntity(request, ville, secteur);
        alerte.setDerniereNotification(null);
        alerte = alerteRepository.save(alerte);
        return AlerteEmploiMapper.toResponse(alerte);
    }

    @Override
    public AlerteEmploiResponse updateAlerte(UUID id, AlerteEmploiRequest request) {
        AlerteEmploi alerte = alerteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Alerte introuvable."));

        Ville ville = null;
        if (request.getVilleId() != null) {
            ville = villeRepository.findById(request.getVilleId())
                    .orElseThrow(() -> new ResourceNotFoundException("Ville introuvable."));
        }
        SecteurActivite secteur = null;
        if (request.getSecteurId() != null) {
            secteur = secteurRepository.findById(request.getSecteurId())
                    .orElseThrow(() -> new ResourceNotFoundException("Secteur d'activité introuvable."));
        }

        AlerteEmploiMapper.updateEntity(alerte, request, ville, secteur);
        alerte = alerteRepository.save(alerte);
        return AlerteEmploiMapper.toResponse(alerte);
    }

    @Override
    public void deleteAlerte(UUID id) {
        AlerteEmploi alerte = alerteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Alerte introuvable."));
        alerteRepository.delete(alerte);
    }

    @Override
    public AlerteEmploiResponse getAlerteById(UUID id) {
        AlerteEmploi alerte = alerteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Alerte introuvable."));
        return AlerteEmploiMapper.toResponse(alerte);
    }

    @Override
    public List<AlerteEmploiResponse> getAllAlertes() {
        return alerteRepository.findAll().stream()
                .map(AlerteEmploiMapper::toResponse)
                .toList();
    }

    @Override
    public List<AlerteEmploiResponse> getAlertesByCandidat(UUID candidatId) {
        return alerteRepository.findByCandidatId(candidatId).stream()
                .map(AlerteEmploiMapper::toResponse)
                .toList();
    }

    @Override
    public AlerteEmploiResponse activerAlerte(UUID id) {
        AlerteEmploi alerte = alerteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Alerte introuvable."));
        alerte.setActif(true);
        alerte = alerteRepository.save(alerte);
        return AlerteEmploiMapper.toResponse(alerte);
    }

    @Override
    public AlerteEmploiResponse desactiverAlerte(UUID id) {
        AlerteEmploi alerte = alerteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Alerte introuvable."));
        alerte.setActif(false);
        alerte = alerteRepository.save(alerte);
        return AlerteEmploiMapper.toResponse(alerte);
    }

    @Override
    public List<AlerteEmploiResponse> searchAlertes(UUID candidatId, UUID villeId, UUID secteurId, TypeContrat typeContrat) {
        // Pour simplifier, on utilise les méthodes du repository, mais on peut combiner avec des Specifications si besoin.
        // Ici, on fait une recherche basique en mémoire (à améliorer selon les besoins).
        List<AlerteEmploi> alertes = alerteRepository.findAll();
        if (candidatId != null) {
            alertes = alertes.stream().filter(a -> a.getCandidatId().equals(candidatId)).toList();
        }
        if (villeId != null) {
            alertes = alertes.stream().filter(a -> a.getVille() != null && a.getVille().getId().equals(villeId)).toList();
        }
        if (secteurId != null) {
            alertes = alertes.stream().filter(a -> a.getSecteur() != null && a.getSecteur().getId().equals(secteurId)).toList();
        }
        if (typeContrat != null) {
            alertes = alertes.stream().filter(a -> a.getTypeContrat() == typeContrat).toList();
        }
        return alertes.stream().map(AlerteEmploiMapper::toResponse).toList();
    }
}