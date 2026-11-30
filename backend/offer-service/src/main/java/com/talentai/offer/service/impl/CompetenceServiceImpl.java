package com.talentai.offer.service.impl;

import com.talentai.offer.dto.request.CompetenceRequest;
import com.talentai.offer.dto.response.CompetenceResponse;
import com.talentai.offer.entity.Competence;
import com.talentai.offer.exception.DuplicateResourceException;
import com.talentai.offer.exception.ResourceNotFoundException;
import com.talentai.offer.mapper.CompetenceMapper;
import com.talentai.offer.repository.CompetenceRepository;
import com.talentai.offer.service.CompetenceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class CompetenceServiceImpl implements CompetenceService {

    private final CompetenceRepository competenceRepository;

    @Override
    public CompetenceResponse createCompetence(CompetenceRequest request) {
        request.setNom(request.getNom().trim());
        if (competenceRepository.existsByNomIgnoreCase(request.getNom())) {
            throw new DuplicateResourceException("Cette compétence existe déjà.");
        }

        Competence competence = CompetenceMapper.toEntity(request);
        competence.setValidee(true);
        competence.setUtilisateurIds(new ArrayList<>());

        competence = competenceRepository.save(competence);

        return CompetenceMapper.toResponse(competence);
    }

    @Override
    public CompetenceResponse updateCompetence(UUID id, CompetenceRequest request) {
        request.setNom(request.getNom().trim());
        Competence competence = competenceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Compétence introuvable."));

        if (!competence.getNom().equalsIgnoreCase(request.getNom())
                && competenceRepository.existsByNomIgnoreCase(request.getNom())) {
            throw new DuplicateResourceException("Une compétence avec ce nom existe déjà.");
        }

        CompetenceMapper.updateEntity(competence, request);

        competence = competenceRepository.save(competence);

        return CompetenceMapper.toResponse(competence);
    }

    @Override
    public void deleteCompetence(UUID id) {
        Competence competence = competenceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Compétence introuvable."));
        competenceRepository.delete(competence);
        log.info("🗑️ Compétence supprimée: {}", id);
    }

    @Override
    public CompetenceResponse getCompetenceById(UUID id) {
        Competence competence = competenceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Compétence introuvable."));
        return CompetenceMapper.toResponse(competence);
    }

    @Override
    public List<CompetenceResponse> getAllCompetences() {
        return competenceRepository.findByValideeTrue()
                .stream()
                .map(CompetenceMapper::toResponse)
                .toList();
    }

    @Override
    public List<CompetenceResponse> searchByNom(String nom) {
        nom = nom.trim();
        return competenceRepository
                .findByNomContainingIgnoreCaseAndValideeTrue(nom)
                .stream()
                .map(CompetenceMapper::toResponse)
                .toList();
    }

    @Override
    public void validerCompetence(UUID id) {
        Competence competence = competenceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Compétence introuvable."));

        if (Boolean.TRUE.equals(competence.getValidee())) {
            return;
        }
        competence.setValidee(true);
        competenceRepository.save(competence);
        log.info("✅ Compétence validée: {}", competence.getNom());
    }

    @Override
    public List<CompetenceResponse> getCompetencesEnAttente() {
        return competenceRepository.findByValideeFalse()
                .stream()
                .map(CompetenceMapper::toResponse)
                .toList();
    }

    @Override
    public CompetenceResponse proposerCompetence(CompetenceRequest request) {
        request.setNom(request.getNom().trim());

        if (competenceRepository.existsByNomIgnoreCase(request.getNom())) {
            throw new DuplicateResourceException("Cette compétence existe déjà.");
        }

        Competence competence = CompetenceMapper.toEntity(request);
        competence.setValidee(false);
        competence.setUtilisateurIds(new ArrayList<>());

        competence = competenceRepository.save(competence);

        return CompetenceMapper.toResponse(competence);
    }

    // ============================================================
    // ✅ MÉTHODES POUR LA RELATION MANYTOMANY
    // ============================================================

    @Override
    @Transactional(readOnly = true)
    public List<CompetenceResponse> getCompetencesByUtilisateurId(UUID utilisateurId) {
        List<Competence> competences = competenceRepository.findCompetencesByUtilisateurId(utilisateurId);
        return competences.stream()
                .map(CompetenceMapper::toResponse)
                .toList();
    }

    @Override
    public CompetenceResponse addCompetenceToUser(UUID utilisateurId, CompetenceRequest request) {
        request.setNom(request.getNom().trim().toLowerCase());
        
        // ✅ Vérifier si l'utilisateur possède déjà cette compétence
        if (competenceRepository.existsByUtilisateurIdAndNomIgnoreCase(utilisateurId, request.getNom())) {
            throw new DuplicateResourceException("Vous possédez déjà cette compétence.");
        }

        // ✅ Vérifier si la compétence existe globalement
        Competence competence = competenceRepository.findByNomIgnoreCase(request.getNom())
                .orElse(null);

        if (competence == null) {
            // ✅ Créer une nouvelle compétence
            competence = CompetenceMapper.toEntity(request);
            competence.setValidee(true);
            competence.setUtilisateurIds(new ArrayList<>());
        }
        
        // ✅ Ajouter l'utilisateur à la liste des utilisateurs de la compétence
        if (competence.getUtilisateurIds() == null) {
            competence.setUtilisateurIds(new ArrayList<>());
        }
        if (!competence.getUtilisateurIds().contains(utilisateurId)) {
            competence.getUtilisateurIds().add(utilisateurId);
        }
        
        competence = competenceRepository.save(competence);
        log.info("✅ Compétence '{}' ajoutée à l'utilisateur {}", competence.getNom(), utilisateurId);
        
        return CompetenceMapper.toResponse(competence);
    }

    @Override
    public void removeCompetenceFromUser(UUID utilisateurId, UUID competenceId) {
        Competence competence = competenceRepository.findById(competenceId)
                .orElseThrow(() -> new ResourceNotFoundException("Compétence introuvable."));
        
        // ✅ Vérifier que l'utilisateur possède cette compétence
        if (competence.getUtilisateurIds() == null || !competence.getUtilisateurIds().contains(utilisateurId)) {
            throw new RuntimeException("Cette compétence ne vous appartient pas.");
        }
        
        // ✅ SUPPRIMER UNIQUEMENT LA LIAISON (pas la compétence)
        competence.getUtilisateurIds().remove(utilisateurId);
        
        // ✅ Sauvegarder la compétence (la compétence elle-même reste en base)
        competenceRepository.save(competence);
        
        log.info("🗑️ Liaison supprimée: compétence '{}' retirée de l'utilisateur {}", competence.getNom(), utilisateurId);
    }

    @Override
    public void removeAllCompetencesFromUser(UUID utilisateurId) {
        // ✅ Récupérer toutes les compétences de l'utilisateur
        List<Competence> competences = competenceRepository.findAllCompetencesByUtilisateurId(utilisateurId);
        
        for (Competence competence : competences) {
            if (competence.getUtilisateurIds() != null && competence.getUtilisateurIds().contains(utilisateurId)) {
                // ✅ SUPPRIMER UNIQUEMENT LA LIAISON
                competence.getUtilisateurIds().remove(utilisateurId);
                competenceRepository.save(competence);
            }
        }
        
        log.info("🗑️ Toutes les liaisons supprimées pour l'utilisateur {}", utilisateurId);
    }
}