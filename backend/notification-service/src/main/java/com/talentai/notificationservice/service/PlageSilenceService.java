package com.talentai.notificationservice.service;

import com.talentai.notificationservice.dto.PlageSilenceDTO;
import com.talentai.notificationservice.entity.PlageSilence;
import com.talentai.notificationservice.exception.PlageSilenceNotFoundException;
import com.talentai.notificationservice.mapper.PlageSilenceMapper;
import com.talentai.notificationservice.repository.PlageSilenceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZonedDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class PlageSilenceService {

    private final PlageSilenceRepository plageSilenceRepository;
    private final PlageSilenceMapper mapper;

    public PlageSilenceDTO creer(UUID utilisateurId, PlageSilenceDTO dto) {
        // ✅ Vérifier que les heures sont valides
        if (dto.getHeureDebut() == null || dto.getHeureFin() == null) {
            throw new IllegalArgumentException("Les heures de début et de fin sont obligatoires");
        }
        
        PlageSilence entity = mapper.toEntity(dto);
        entity.setUtilisateurId(utilisateurId);
        
        // ✅ S'assurer que fuseauHoraire a une valeur par défaut
        if (entity.getFuseauHoraire() == null) {
            entity.setFuseauHoraire("Africa/Casablanca");
        }
        
        // ✅ S'assurer que joursActifs n'est pas null
        if (entity.getJoursActifs() == null) {
            entity.setJoursActifs(new java.util.ArrayList<>());
        }
        
        PlageSilence saved = plageSilenceRepository.save(entity);
        log.info("✅ Plage de silence créée: {} - {} pour l'utilisateur {}", 
                saved.getHeureDebut(), saved.getHeureFin(), utilisateurId);
        
        return mapper.toDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<PlageSilenceDTO> lister(UUID utilisateurId) {
        List<PlageSilence> plages = plageSilenceRepository.findByUtilisateurId(utilisateurId);
        return mapper.toDTOList(plages);
    }

    public void supprimer(UUID id) {
        if (!plageSilenceRepository.existsById(id)) {
            throw new PlageSilenceNotFoundException(id);
        }
        plageSilenceRepository.deleteById(id);
        log.info("🗑️ Plage de silence supprimée: {}", id);
    }

    @Transactional(readOnly = true)
    public boolean estActuellementEnPlageSilence(UUID utilisateurId) {
        List<PlageSilence> plages = plageSilenceRepository.findByUtilisateurId(utilisateurId);
        ZonedDateTime maintenant = ZonedDateTime.now();
        return plages.stream().anyMatch(plage -> plage.estDansPlageSilence(maintenant));
    }
}