// src/main/java/com/talentai/notificationservice/service/PreferenceNotificationService.java
package com.talentai.notificationservice.service;

import com.talentai.notificationservice.dto.PreferenceNotificationDTO;
import com.talentai.notificationservice.dto.PreferenceNotificationUpdateDTO;
import com.talentai.notificationservice.entity.CanalNotification;
import com.talentai.notificationservice.entity.PreferenceNotification;
import com.talentai.notificationservice.entity.TypeNotification;
import com.talentai.notificationservice.mapper.PreferenceNotificationMapper;
import com.talentai.notificationservice.repository.PreferenceNotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class PreferenceNotificationService {

    private final PreferenceNotificationRepository preferenceRepository;
    private final PreferenceNotificationMapper mapper;

    @Transactional(readOnly = true)
    public List<PreferenceNotificationDTO> getPreferences(UUID utilisateurId) {
        return mapper.toDTOList(preferenceRepository.findByUtilisateurId(utilisateurId));
    }

    public PreferenceNotificationDTO mettreAJour(UUID utilisateurId, PreferenceNotificationUpdateDTO dto) {
        PreferenceNotification preference = preferenceRepository
                .findByUtilisateurIdAndType(utilisateurId, dto.getType())
                .orElseGet(() -> PreferenceNotification.builder()
                        .utilisateurId(utilisateurId)
                        .type(dto.getType())
                        .build());

        preference.setCanalEmailActif(dto.getCanalEmailActif());
        preference.setCanalInAppActif(dto.getCanalInAppActif());

        log.info("📝 Préférence mise à jour pour {} - Email: {}, InApp: {}", 
                utilisateurId, dto.getCanalEmailActif(), dto.getCanalInAppActif());

        return mapper.toDTO(preferenceRepository.save(preference));
    }

    /**
     * Verifie si un canal est autorise pour un utilisateur et un type de notification.
     * Si aucune preference n'est definie, on autorise par defaut pour les deux canaux.
     */
    @Transactional(readOnly = true)
    public boolean estCanalAutorise(UUID utilisateurId, TypeNotification type, CanalNotification canal) {
        if (utilisateurId == null) {
            return true;
        }
        
        return preferenceRepository.findByUtilisateurIdAndType(utilisateurId, type)
                .map(pref -> pref.estCanalAutorise(canal))
                .orElse(true); // ✅ Par défaut, les deux canaux sont autorisés
    }
}