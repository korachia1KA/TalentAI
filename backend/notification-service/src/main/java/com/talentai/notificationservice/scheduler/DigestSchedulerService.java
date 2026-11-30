package com.talentai.notificationservice.scheduler;

import com.talentai.notificationservice.service.DigestNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DigestSchedulerService {

    private final DigestNotificationService digestNotificationService;

    /**
     * Verifie toutes les heures s'il y a des digests dont la date d'envoi est depassee.
     * Frequence volontairement courte : la vraie temporisation (quotidien/hebdo) est geree
     * par le champ prochaineDateEnvoi de chaque DigestNotification.
     */
    @Scheduled(fixedRate = 3_600_000) // toutes les heures
    public void envoyerDigests() {
        log.info("Verification des digests a envoyer...");
        digestNotificationService.envoyerDigestsEnAttente();
    }
}
