package com.talentai.notificationservice.repository;

import com.talentai.notificationservice.entity.PreferenceNotification;
import com.talentai.notificationservice.entity.TypeNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PreferenceNotificationRepository extends JpaRepository<PreferenceNotification, UUID> {

    Optional<PreferenceNotification> findByUtilisateurIdAndType(UUID utilisateurId, TypeNotification type);

    List<PreferenceNotification> findByUtilisateurId(UUID utilisateurId);
}
