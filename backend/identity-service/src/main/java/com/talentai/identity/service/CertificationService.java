package com.talentai.identity.service;

import com.talentai.identity.dto.CertificationDTO;
import com.talentai.identity.entity.Certification;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.exception.ResourceNotFoundException;
import com.talentai.identity.mapper.CertificationMapper;
import com.talentai.identity.repository.CertificationRepository;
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
public class CertificationService {

    private final CertificationRepository certificationRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final CertificationMapper certificationMapper;

    @Transactional(readOnly = true)
    public List<CertificationDTO> getCertificationsByUtilisateur(UUID utilisateurId) {
        List<Certification> certifications = certificationRepository
            .findByUtilisateurIdAndEstActifTrueOrderByOrdreAffichageAscDateObtentionDesc(utilisateurId);
        return certificationMapper.toDTOList(certifications);
    }

    @Transactional(readOnly = true)
    public CertificationDTO getCertificationById(UUID id) {
        Certification certification = certificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Certification non trouvée avec l'ID: " + id));
        return certificationMapper.toDTO(certification);
    }

    @Transactional
    public CertificationDTO creerCertification(UUID utilisateurId, Certification certification) {
        Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + utilisateurId));

        certification.setUtilisateur(utilisateur);
        certification.setEstActif(true);
        
        Certification saved = certificationRepository.save(certification);
        log.info("✅ Certification créée pour l'utilisateur {}: {}", utilisateurId, certification.getNom());
        return certificationMapper.toDTO(saved);
    }

    @Transactional
    public CertificationDTO modifierCertification(UUID id, Certification certificationModifiee) {
        Certification existing = certificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Certification non trouvée avec l'ID: " + id));
        
        existing.setNom(certificationModifiee.getNom());
        existing.setOrganisme(certificationModifiee.getOrganisme());
        existing.setDateObtention(certificationModifiee.getDateObtention());
        existing.setDateExpiration(certificationModifiee.getDateExpiration());
        existing.setUrlCredential(certificationModifiee.getUrlCredential());
        existing.setIdentifiantCredential(certificationModifiee.getIdentifiantCredential());
        existing.setDescription(certificationModifiee.getDescription());
        existing.setOrdreAffichage(certificationModifiee.getOrdreAffichage());
        
        Certification saved = certificationRepository.save(existing);
        log.info("✅ Certification modifiée: {}", id);
        return certificationMapper.toDTO(saved);
    }

    @Transactional
    public void supprimerCertification(UUID id) {
        Certification certification = certificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Certification non trouvée avec l'ID: " + id));
        certification.setEstActif(false);
        certificationRepository.save(certification);
        log.info("🗑️ Certification supprimée (soft delete): {}", id);
    }

    @Transactional
    public void supprimerDefinitivementCertification(UUID id) {
        certificationRepository.deleteById(id);
        log.info("🗑️ Certification supprimée définitivement: {}", id);
    }
}