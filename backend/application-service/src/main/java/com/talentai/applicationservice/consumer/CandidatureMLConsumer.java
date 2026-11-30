package com.talentai.applicationservice.consumer;

import com.talentai.applicationservice.event.NouvelleCandidatureEvent;
import com.talentai.applicationservice.service.CandidatureMLService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class CandidatureMLConsumer {

    private final CandidatureMLService candidatureMLService;

    @KafkaListener(
            topics = "candidature.creee",
            groupId = "application-service-ml"
    )
    public void consommer(
            NouvelleCandidatureEvent event
    ) {

        log.info(
                "Nouvelle candidature reçue pour analyse ML : {}",
                event.getCandidatureId()
        );

        try {

            candidatureMLService.analyserCandidature(
                    event.getCandidatureId()
            );

            log.info(
                    "Analyse ML terminée pour candidature={}",
                    event.getCandidatureId()
            );

        } catch (Exception e) {

            log.error(
                    "Erreur analyse ML candidature={}",
                    event.getCandidatureId(),
                    e
            );

            throw e;
        }
    }
}