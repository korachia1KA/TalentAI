package com.talentai.applicationservice.event;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class EventPublisher {

    private static final String TOPIC_NOUVELLE_CANDIDATURE = "candidature.creee";
    private static final String TOPIC_STATUT_CHANGE = "candidature.statut_change";

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public void publierNouvelleCandidature(NouvelleCandidatureEvent event) {
        log.info("Publication evenement nouvelle_candidature pour candidatureId={}", event.getCandidatureId());
        kafkaTemplate.send(TOPIC_NOUVELLE_CANDIDATURE, event.getCandidatureId().toString(), event);
    }

    public void publierChangementStatut(StatutCandidatureChangeEvent event) {
        log.info("Publication evenement statut_change {} -> {} pour candidatureId={}",
                event.getAncienStatut(), event.getNouveauStatut(), event.getCandidatureId());
        kafkaTemplate.send(TOPIC_STATUT_CHANGE, event.getCandidatureId().toString(), event);
    }
}
