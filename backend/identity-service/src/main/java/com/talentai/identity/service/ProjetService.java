package com.talentai.identity.service;

import com.talentai.identity.dto.ProjetDTO;
import com.talentai.identity.entity.Projet;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.exception.ResourceNotFoundException;
import com.talentai.identity.mapper.ProjetMapper;
import com.talentai.identity.repository.ProjetRepository;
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
public class ProjetService {

    private final ProjetRepository projetRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final ProjetMapper projetMapper;

    @Transactional(readOnly = true)
    public List<ProjetDTO> getProjetsByUtilisateur(UUID utilisateurId) {
        List<Projet> projets = projetRepository
            .findByUtilisateurIdAndEstActifTrueOrderByOrdreAffichageAscDateCreationDesc(utilisateurId);
        return projetMapper.toDTOList(projets);
    }

    @Transactional(readOnly = true)
    public ProjetDTO getProjetById(UUID id) {
        Projet projet = projetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Projet non trouvé avec l'ID: " + id));
        return projetMapper.toDTO(projet);
    }

    @Transactional
    public ProjetDTO creerProjet(UUID utilisateurId, Projet projet) {
        Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + utilisateurId));

        projet.setUtilisateur(utilisateur);
        projet.setEstActif(true);
        
        Projet saved = projetRepository.save(projet);
        log.info("✅ Projet créé pour l'utilisateur {}: {}", utilisateurId, projet.getTitre());
        return projetMapper.toDTO(saved);
    }

    @Transactional
    public ProjetDTO modifierProjet(UUID id, Projet projetModifie) {
        Projet existing = projetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Projet non trouvé avec l'ID: " + id));
        
        existing.setTitre(projetModifie.getTitre());
        existing.setDescription(projetModifie.getDescription());
        existing.setRole(projetModifie.getRole());
        existing.setStatut(projetModifie.getStatut());
        existing.setDateDebut(projetModifie.getDateDebut());
        existing.setDateFin(projetModifie.getDateFin());
        existing.setEnCours(projetModifie.getEnCours());
        existing.setUrlProjet(projetModifie.getUrlProjet());
        existing.setUrlRepo(projetModifie.getUrlRepo());
        existing.setImagePrincipale(projetModifie.getImagePrincipale());
        existing.setTechnologiePrincipale(projetModifie.getTechnologiePrincipale());
        existing.setTechnologies(projetModifie.getTechnologies());
        existing.setCompetencesAcquises(projetModifie.getCompetencesAcquises());
        existing.setOrdreAffichage(projetModifie.getOrdreAffichage());
        
        Projet saved = projetRepository.save(existing);
        log.info("✅ Projet modifié: {}", id);
        return projetMapper.toDTO(saved);
    }

    @Transactional
    public void supprimerProjet(UUID id) {
        Projet projet = projetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Projet non trouvé avec l'ID: " + id));
        projet.setEstActif(false);
        projetRepository.save(projet);
        log.info("🗑️ Projet supprimé (soft delete): {}", id);
    }

    @Transactional
    public void supprimerDefinitivementProjet(UUID id) {
        projetRepository.deleteById(id);
        log.info("🗑️ Projet supprimé définitivement: {}", id);
    }
}