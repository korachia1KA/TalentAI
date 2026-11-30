package com.talentai.notificationservice.repository;

import com.talentai.notificationservice.entity.DigestNotification;
import com.talentai.notificationservice.entity.TypeNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DigestNotificationRepository extends JpaRepository<DigestNotification, UUID> {

    Optional<DigestNotification> findByUtilisateurIdAndType(UUID utilisateurId, TypeNotification type);

    List<DigestNotification> findByProchaineDateEnvoiBefore(LocalDateTime instant);
}
