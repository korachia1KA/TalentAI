package com.talentai.identity.service;

import com.talentai.identity.dto.FormationDTO;
import com.talentai.identity.entity.Formation;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.exception.ResourceNotFoundException;
import com.talentai.identity.mapper.FormationMapper;
import com.talentai.identity.repository.FormationRepository;
import com.talentai.identity.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class FormationService {

    private final FormationRepository formationRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final FormationMapper formationMapper;

    @Transactional(readOnly = true)
    public List<FormationDTO> getFormationsByUtilisateur(UUID utilisateurId) {
        List<Formation> formations = formationRepository
            .findByUtilisateurIdAndEstActifTrueOrderByOrdreAffichageAscDateDebutDesc(utilisateurId);
        return formationMapper.toDTOList(formations);
    }

    @Transactional(readOnly = true)
    public FormationDTO getFormationById(UUID id) {
        Formation formation = formationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Formation non trouvée avec l'ID: " + id));
        return formationMapper.toDTO(formation);
    }

    @Transactional
    public FormationDTO creerFormation(UUID utilisateurId, Formation formation) {
        Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + utilisateurId));

        formation.setUtilisateur(utilisateur);
        formation.setEstActif(true);
        
        Formation saved = formationRepository.save(formation);
        log.info("✅ Formation créée pour l'utilisateur {}: {}", utilisateurId, formation.getDiplome());
        return formationMapper.toDTO(saved);
    }

    @Transactional
    public FormationDTO modifierFormation(UUID id, Formation formationModifiee) {
        Formation existing = formationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Formation non trouvée avec l'ID: " + id));
        
        existing.setEtablissement(formationModifiee.getEtablissement());
        existing.setDiplome(formationModifiee.getDiplome());
        existing.setDomaine(formationModifiee.getDomaine());
        existing.setNiveau(formationModifiee.getNiveau());
        existing.setDateDebut(formationModifiee.getDateDebut());
        existing.setDateFin(formationModifiee.getDateFin());
        existing.setEnCours(formationModifiee.getEnCours());
        existing.setDescription(formationModifiee.getDescription());
        existing.setMoyenne(formationModifiee.getMoyenne());
        existing.setCompetencesAcquises(formationModifiee.getCompetencesAcquises());
        existing.setOrdreAffichage(formationModifiee.getOrdreAffichage());
        
        Formation saved = formationRepository.save(existing);
        log.info("✅ Formation modifiée: {}", id);
        return formationMapper.toDTO(saved);
    }

    @Transactional
    public void supprimerFormation(UUID id) {
        Formation formation = formationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Formation non trouvée avec l'ID: " + id));
        formation.setEstActif(false);
        formationRepository.save(formation);
        log.info("🗑️ Formation supprimée (soft delete): {}", id);
    }

    @Transactional
    public void supprimerDefinitivementFormation(UUID id) {
        formationRepository.deleteById(id);
        log.info("🗑️ Formation supprimée définitivement: {}", id);
    }
}