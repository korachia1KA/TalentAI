package com.talentai.notificationservice.service;

import com.talentai.notificationservice.dto.NotificationDTO;
import com.talentai.notificationservice.dto.NotificationRequestDTO;

import java.util.List;
import java.util.UUID;

public interface NotificationService {

    NotificationDTO creerEtEnvoyer(NotificationRequestDTO request);

    List<NotificationDTO> getHistorique(UUID destinataireId);

    NotificationDTO getStatut(UUID notificationId);
// À ajouter dans NotificationService.java

    List<NotificationDTO> getHistoriqueInApp(UUID destinataireId);
    void marquerCommeLue(UUID notificationId);
    void marquerToutCommeLues(UUID destinataireId);
    long getNombreNonLues(UUID destinataireId);
    NotificationDTO renvoyer(UUID notificationId);
}
