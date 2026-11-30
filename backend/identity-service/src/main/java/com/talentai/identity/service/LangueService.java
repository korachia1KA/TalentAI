package com.talentai.identity.service;

import com.talentai.identity.dto.LangueDTO;
import com.talentai.identity.entity.Langue;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.exception.ResourceNotFoundException;
import com.talentai.identity.mapper.LangueMapper;
import com.talentai.identity.repository.LangueRepository;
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
public class LangueService {

    private final LangueRepository langueRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final LangueMapper langueMapper;

    @Transactional(readOnly = true)
    public List<LangueDTO> getLanguesByUtilisateur(UUID utilisateurId) {
        List<Langue> langues = langueRepository
            .findByUtilisateurIdAndEstActifTrueOrderByOrdreAffichageAsc(utilisateurId);
        return langueMapper.toDTOList(langues);
    }

    @Transactional(readOnly = true)
    public LangueDTO getLangueById(UUID id) {
        Langue langue = langueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Langue non trouvée avec l'ID: " + id));
        return langueMapper.toDTO(langue);
    }

    @Transactional
    public LangueDTO creerLangue(UUID utilisateurId, Langue langue) {
        Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + utilisateurId));

        langue.setUtilisateur(utilisateur);
        langue.setEstActif(true);
        
        Langue saved = langueRepository.save(langue);
        log.info("✅ Langue créée pour l'utilisateur {}: {}", utilisateurId, langue.getNom());
        return langueMapper.toDTO(saved);
    }

    @Transactional
    public LangueDTO modifierLangue(UUID id, Langue langueModifiee) {
        Langue existing = langueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Langue non trouvée avec l'ID: " + id));
        
        existing.setNom(langueModifiee.getNom());
        existing.setNiveau(langueModifiee.getNiveau());
        existing.setOrdreAffichage(langueModifiee.getOrdreAffichage());
        
        Langue saved = langueRepository.save(existing);
        log.info("✅ Langue modifiée: {}", id);
        return langueMapper.toDTO(saved);
    }

    @Transactional
    public void supprimerLangue(UUID id) {
        Langue langue = langueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Langue non trouvée avec l'ID: " + id));
        langue.setEstActif(false);
        langueRepository.save(langue);
        log.info("🗑️ Langue supprimée (soft delete): {}", id);
    }

    @Transactional
    public void supprimerDefinitivementLangue(UUID id) {
        langueRepository.deleteById(id);
        log.info("🗑️ Langue supprimée définitivement: {}", id);
    }
}