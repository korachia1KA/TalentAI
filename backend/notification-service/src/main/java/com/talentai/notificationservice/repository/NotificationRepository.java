// src/main/java/com/talentai/notificationservice/repository/NotificationRepository.java
package com.talentai.notificationservice.repository;

import com.talentai.notificationservice.entity.CanalNotification;
import com.talentai.notificationservice.entity.Notification;
import com.talentai.notificationservice.entity.StatutNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface NotificationRepository extends JpaRepository<Notification, UUID> {

    // ============================================================
    // HISTORIQUE
    // ============================================================

    List<Notification> findByDestinataireIdOrderByDateCreationDesc(UUID destinataireId);

    List<Notification> findByDestinataireIdAndCanalOrderByDateCreationDesc(
            UUID destinataireId, CanalNotification canal
    );

    // ============================================================
    // STATUT
    // ============================================================

    List<Notification> findByStatut(StatutNotification statut);

    // ============================================================
    // LECTURE (IN_APP)
    // ============================================================

    List<Notification> findByDestinataireIdAndLueFalseAndCanal(
            UUID destinataireId, CanalNotification canal
    );

    long countByDestinataireIdAndLueFalseAndCanal(
            UUID destinataireId, CanalNotification canal
    );

    List<Notification> findByDestinataireIdAndLueFalse(UUID destinataireId);

    // ============================================================
    // REQUÊTE JPQL PERSONNALISÉE (si besoin)
    // ============================================================

    @Query("SELECT n FROM Notification n WHERE n.destinataireId = :userId AND n.lue = false AND n.canal = :canal")
    List<Notification> findNonLuesByUserAndCanal(
            @Param("userId") UUID userId,
            @Param("canal") CanalNotification canal
    );

    @Query("SELECT COUNT(n) FROM Notification n WHERE n.destinataireId = :userId AND n.lue = false AND n.canal = :canal")
    long countNonLuesByUserAndCanal(
            @Param("userId") UUID userId,
            @Param("canal") CanalNotification canal
    );
}