package com.talentai.identity.service;

import com.talentai.identity.dto.ExperienceDTO;
import com.talentai.identity.entity.Experience;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.exception.ResourceNotFoundException;
import com.talentai.identity.mapper.ExperienceMapper;
import com.talentai.identity.repository.ExperienceRepository;
import com.talentai.identity.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExperienceService {

    private final ExperienceRepository experienceRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final ExperienceMapper experienceMapper;

    @Transactional(readOnly = true)
    public List<ExperienceDTO> getExperiencesByUtilisateur(UUID utilisateurId) {
        List<Experience> experiences = experienceRepository
            .findByUtilisateurIdAndEstActifTrueOrderByOrdreAffichageAscDateDebutDesc(utilisateurId);
        return experienceMapper.toDTOList(experiences);
    }

    @Transactional(readOnly = true)
    public List<ExperienceDTO> getAllExperiencesByUtilisateur(UUID utilisateurId) {
        List<Experience> experiences = experienceRepository
            .findByUtilisateurIdOrderByDateDebutDesc(utilisateurId);
        return experienceMapper.toDTOList(experiences);
    }

    @Transactional(readOnly = true)
    public ExperienceDTO getExperienceById(UUID id) {
        Experience experience = experienceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expérience non trouvée avec l'ID: " + id));
        return experienceMapper.toDTO(experience);
    }

    @Transactional
    public ExperienceDTO creerExperience(UUID utilisateurId, Experience experience) {
        Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + utilisateurId));

        experience.setUtilisateur(utilisateur);
        experience.setEstActif(true);
        
        Experience saved = experienceRepository.save(experience);
        log.info("✅ Expérience créée pour l'utilisateur {}: {}", utilisateurId, experience.getTitre());
        return experienceMapper.toDTO(saved);
    }

    @Transactional
    public ExperienceDTO modifierExperience(UUID id, Experience experienceModifiee) {
        Experience existing = experienceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expérience non trouvée avec l'ID: " + id));
        
        existing.setTitre(experienceModifiee.getTitre());
        existing.setEntreprise(experienceModifiee.getEntreprise());
        existing.setPoste(experienceModifiee.getPoste());
        existing.setLieu(experienceModifiee.getLieu());
        existing.setTypeEmploi(experienceModifiee.getTypeEmploi());
        existing.setDateDebut(experienceModifiee.getDateDebut());
        existing.setDateFin(experienceModifiee.getDateFin());
        existing.setEnCours(experienceModifiee.getEnCours());
        existing.setDescription(experienceModifiee.getDescription());
        existing.setCompetencesAcquises(experienceModifiee.getCompetencesAcquises());
        existing.setOrdreAffichage(experienceModifiee.getOrdreAffichage());
        
        Experience saved = experienceRepository.save(existing);
        log.info("✅ Expérience modifiée: {}", id);
        return experienceMapper.toDTO(saved);
    }

    @Transactional
    public void supprimerExperience(UUID id) {
        Experience experience = experienceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expérience non trouvée avec l'ID: " + id));
        experience.setEstActif(false);
        experienceRepository.save(experience);
        log.info("🗑️ Expérience supprimée (soft delete): {}", id);
    }

    @Transactional
    public void supprimerDefinitivementExperience(UUID id) {
        experienceRepository.deleteById(id);
        log.info("🗑️ Expérience supprimée définitivement: {}", id);
    }

    @Transactional
    public void reordonnerExperiences(UUID utilisateurId, List<UUID> ids) {
        List<Experience> experiences = experienceRepository
                .findByUtilisateurIdAndEstActifTrueOrderByOrdreAffichageAscDateDebutDesc(utilisateurId);
        
        AtomicInteger index = new AtomicInteger(0);
        for (UUID id : ids) {
            int currentIndex = index.getAndIncrement();
            experiences.stream()
                    .filter(e -> e.getId().equals(id))
                    .findFirst()
                    .ifPresent(e -> e.setOrdreAffichage(currentIndex));
        }
        
        experienceRepository.saveAll(experiences);
        log.info("📋 Expériences réordonnées pour l'utilisateur: {}", utilisateurId);
    }
}