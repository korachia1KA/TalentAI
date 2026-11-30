package com.talentai.applicationservice.config;

import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.common.serialization.StringSerializer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.core.DefaultKafkaProducerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.core.ProducerFactory;
import org.springframework.kafka.support.serializer.JsonSerializer;

import java.util.HashMap;
import java.util.Map;

@Configuration
public class KafkaProducerConfig {

    @Value("${spring.kafka.bootstrap-servers}")
    private String bootstrapServers;

    @Bean
    public ProducerFactory<String, Object> producerFactory() {
        Map<String, Object> config = new HashMap<>();
        config.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        config.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
        config.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, JsonSerializer.class);
        return new DefaultKafkaProducerFactory<>(config);
    }

    @Bean
    public KafkaTemplate<String, Object> kafkaTemplate() {
        return new KafkaTemplate<>(producerFactory());
    }
}package com.talentai.applicationservice.event;  // ✅ BON PACKAGE

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CandidatureEvent {
    private UUID candidatureId;
    private String statut;
    private String ancienStatut;
    private String eventType;
    private LocalDateTime timestamp;
}package com.talentai.applicationservice.event;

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
package com.talentai.applicationservice.event;

import com.talentai.applicationservice.entity.StatutCandidature;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Publie sur le topic "candidature.statut_change" a chaque changement de statut.
 * Consomme par : Notification Service (email au candidat), Dashboard Service (statistiques).
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StatutCandidatureChangeEvent {
    private UUID candidatureId;
    private UUID candidatId;
    private StatutCandidature ancienStatut;
    private StatutCandidature nouveauStatut;
    private LocalDateTime dateChangement;
}package com.talentai.applicationservice.service.impl;

import com.talentai.applicationservice.dto.*;
import com.talentai.applicationservice.entity.Candidature;
import com.talentai.applicationservice.entity.NoteInterne;
import com.talentai.applicationservice.entity.StatutCandidature;
import com.talentai.applicationservice.event.CandidatureEvent;
import com.talentai.applicationservice.event.EventPublisher;
import com.talentai.applicationservice.event.NouvelleCandidatureEvent;
import com.talentai.applicationservice.event.StatutCandidatureChangeEvent;
import com.talentai.applicationservice.exception.*;
import com.talentai.applicationservice.mapper.CandidatureMapper;
import com.talentai.applicationservice.repository.CandidatureRepository;
import com.talentai.applicationservice.repository.NoteInterneRepository;
import com.talentai.applicationservice.service.CandidatureService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CandidatureServiceImpl implements CandidatureService {

    private final CandidatureRepository candidatureRepository;
    private final NoteInterneRepository noteInterneRepository;
    private final CandidatureMapper mapper;
    private final EventPublisher eventPublisher;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    @Override
    public CandidatureDTO postuler(UUID candidatId, CandidatureCreateDTO dto) {
        log.info("📝 Nouvelle candidature : candidat={} pour offre={}", candidatId, dto.getOffreId());

        if (dto.getCvId() == null) {
            log.error("❌ CV ID manquant pour la candidature");
            throw new IllegalArgumentException("Le CV est obligatoire pour postuler");
        }

        if (candidatureRepository.existsByCandidatIdAndOffreId(candidatId, dto.getOffreId())) {
            log.warn("⚠️ Candidature déjà existante pour candidat {} et offre {}", candidatId, dto.getOffreId());
            throw new CandidatureDejaExistanteException(candidatId, dto.getOffreId());
        }

        Candidature candidature = mapper.toEntity(dto);
        candidature.setCandidatId(candidatId);
        candidature.soumettre();
        Candidature enregistree = candidatureRepository.save(candidature);
        log.info("✅ Candidature créée avec ID: {}", enregistree.getId());

        NouvelleCandidatureEvent event = NouvelleCandidatureEvent.builder()
                .candidatureId(enregistree.getId())
                .candidatId(enregistree.getCandidatId())
                .offreId(enregistree.getOffreId())
                .cvId(enregistree.getCvId())
                .lettreMotivationId(enregistree.getLettreMotivationId())
                .dateSoumission(enregistree.getDateSoumission())
                .build();
        eventPublisher.publierNouvelleCandidature(event);

        CandidatureEvent dashboardEvent = CandidatureEvent.builder()
                .candidatureId(enregistree.getId())
                .statut(enregistree.getStatut().name())
                .eventType("CREATED")
                .timestamp(LocalDateTime.now())
                .build();
        kafkaTemplate.send("candidature.events", dashboardEvent);
        log.info("📤 Événement Dashboard envoyé: CREATED");

        return mapper.toDTO(enregistree);
    }

    @Override
    @Transactional(readOnly = true)
    public CandidatureDetailDTO getDetail(UUID candidatureId) {
        Candidature candidature = trouverOuLever(candidatureId);
        return mapper.toDetailDTO(candidature);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CandidatureDTO> listerParOffre(UUID offreId, UUID recruteurId) {
        log.info("📋 Liste des candidatures pour l'offre: {} par recruteur: {}", offreId, recruteurId);
        List<Candidature> candidatures = candidatureRepository.findByOffreId(offreId);
        return mapper.toDTOList(candidatures);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CandidatureDTO> listerParCandidat(UUID candidatId) {
        log.info("📋 Liste des candidatures pour le candidat: {}", candidatId);
        return mapper.toDTOList(candidatureRepository.findByCandidatId(candidatId));
    }

    @Override
    public CandidatureDTO changerStatut(UUID candidatureId, UUID recruteurId, ChangerStatutDTO dto) {
        log.info("🔄 Changement de statut pour la candidature: {} par recruteur: {}", candidatureId, recruteurId);
        Candidature candidature = trouverOuLever(candidatureId);
        
        StatutCandidature ancienStatut = candidature.getStatut();

        try {
            candidature.modifierStatut(dto.getNouveauStatut());
        } catch (IllegalStateException e) {
            throw new TransitionStatutInvalideException(ancienStatut, dto.getNouveauStatut());
        }

        Candidature sauvegardee = candidatureRepository.save(candidature);
        log.info("✅ Statut changé de {} à {} pour la candidature: {}", 
            ancienStatut, sauvegardee.getStatut(), sauvegardee.getId());

        eventPublisher.publierChangementStatut(
                StatutCandidatureChangeEvent.builder()
                        .candidatureId(sauvegardee.getId())
                        .candidatId(sauvegardee.getCandidatId())
                        .ancienStatut(ancienStatut)
                        .nouveauStatut(sauvegardee.getStatut())
                        .dateChangement(sauvegardee.getDateDerniereModification())
                        .build()
        );

        CandidatureEvent dashboardEvent = CandidatureEvent.builder()
                .candidatureId(sauvegardee.getId())
                .statut(sauvegardee.getStatut().name())
                .ancienStatut(ancienStatut.name())
                .eventType("STATUT_CHANGED")
                .timestamp(LocalDateTime.now())
                .build();
        kafkaTemplate.send("candidature.events", dashboardEvent);
        log.info("📤 Événement Dashboard envoyé: STATUT_CHANGED");

        return mapper.toDTO(sauvegardee);
    }

    @Override
    public NoteInterneDTO ajouterNote(UUID candidatureId, UUID recruteurId, NoteInterneCreateDTO dto) {
        log.info("📝 Ajout d'une note pour la candidature: {} par recruteur: {}", candidatureId, recruteurId);
        Candidature candidature = trouverOuLever(candidatureId);

        NoteInterne note = mapper.toNoteInterneEntity(dto);
        note.setRecruteurId(recruteurId);
        candidature.ajouterNote(note);
        candidatureRepository.save(candidature);

        NoteInterne noteEnregistree = candidature.getNotesInternes()
                .get(candidature.getNotesInternes().size() - 1);
        
        log.info("✅ Note ajoutée avec ID: {}", noteEnregistree.getId());

        return mapper.toNoteInterneDTO(noteEnregistree);
    }

    // ✅ NOUVELLES MÉTHODES
    @Override
    @Transactional(readOnly = true)
    public List<CandidatureDTO> getAllCandidatures() {
        log.info("📋 Récupération de toutes les candidatures");
        return mapper.toDTOList(candidatureRepository.findAll());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CandidatureDTO> getCandidaturesByCandidatId(UUID candidatId) {
        log.info("📋 Récupération des candidatures du candidat: {}", candidatId);
        return mapper.toDTOList(candidatureRepository.findByCandidatId(candidatId));
    }

    private Candidature trouverOuLever(UUID candidatureId) {
        return candidatureRepository.findById(candidatureId)
                .orElseThrow(() -> new CandidatureNotFoundException(candidatureId));
    }
}package com.talentai.applicationservice.service.impl;

import com.talentai.applicationservice.service.OffreClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class OffreClientImpl implements OffreClient {

    private final WebClient.Builder webClientBuilder;

    private static final String OFFER_SERVICE_URL = "http://offer-service/api/offres";

    @Override
    public boolean offreExiste(UUID offreId) {
        try {
            webClientBuilder.build()
                    .get()
                    .uri(OFFER_SERVICE_URL + "/{id}", offreId)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();
            return true;
        } catch (Exception e) {
            log.warn("Offre {} introuvable ou Offer Service indisponible : {}", offreId, e.getMessage());
            return false;
        }
    }

    @Override
    public boolean estProprietaire(UUID offreId, UUID recruteurId) {
        try {
            Map<?, ?> reponse = webClientBuilder.build()
                    .get()
                    .uri(OFFER_SERVICE_URL + "/{id}", offreId)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();
            if (reponse == null) return false;
            Object recruteurIdOffre = reponse.get("recruteurId");
            return recruteurId.toString().equals(String.valueOf(recruteurIdOffre));
        } catch (Exception e) {
            log.warn("Impossible de verifier la propriete de l'offre {} : {}", offreId, e.getMessage());
            return false;
        }
    }
}
package com.talentai.notificationservice.listener;

import com.talentai.notificationservice.dto.NotificationRequestDTO;
import com.talentai.notificationservice.entity.TypeNotification;
import com.talentai.notificationservice.listener.event.NouvelleCandidatureEvent;
import com.talentai.notificationservice.listener.event.StatutCandidatureChangeEvent;
import com.talentai.notificationservice.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * Ecoute les evenements publies par l'Application Service et declenche
 * automatiquement l'envoi des notifications correspondantes.
 *
 * C'est ici que se fait le lien "creation de candidature" -> email de confirmation,
 * et "changement de statut" -> email de mise a jour (etape 6 du cahier des charges).
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class CandidatureEventListener {

    private final NotificationService notificationService;

    /**
     * Note pedagogique : dans une version reelle, l'email et le prenom du candidat
     * ne sont pas dans l'evenement Kafka (pour ne pas dupliquer les donnees).
     * On les recupererait via un appel synchrone au Identity Service (WebClient),
     * ou l'evenement inclurait directement ces champs si on accepte un peu de duplication
     * (pattern courant en architecture evenementielle : "event carries state").
     * Ici, par simplicite, on suppose que l'evenement contient deja l'email.
     */
    @KafkaListener(topics = "candidature.creee",
            groupId = "notification-service",
            containerFactory = "nouvelleCandidatureKafkaListenerContainerFactory")

    public void onNouvelleCandidature(NouvelleCandidatureEvent event) {
        log.info("Evenement recu : nouvelle_candidature pour candidatureId={}", event.getCandidatureId());

        try {
            NotificationRequestDTO request = NotificationRequestDTO.builder()
                    .destinataireId(event.getCandidatId())
                    .destinataireEmail(resoudreEmailCandidat(event.getCandidatId()))
                    .type(TypeNotification.CONFIRMATION_CANDIDATURE)
                    .contexte(Map.of("prenom", "Candidat"))
                    .build();

            notificationService.creerEtEnvoyer(request);
        } catch (Exception e) {
            // On ne relance jamais d'exception depuis un listener Kafka sans gestion :
            // cela bloquerait la consommation des messages suivants.
            log.error("Erreur lors du traitement de l'evenement nouvelle_candidature : {}", e.getMessage());
        }
    }

    @KafkaListener(topics = "candidature.statut_change",
            groupId = "notification-service",
            containerFactory = "statutCandidatureKafkaListenerContainerFactory")
    public void onStatutCandidatureChange(StatutCandidatureChangeEvent event) {
        log.info("Evenement recu : statut_change {} -> {} pour candidatureId={}",
                event.getAncienStatut(), event.getNouveauStatut(), event.getCandidatureId());

        try {
            NotificationRequestDTO request = NotificationRequestDTO.builder()
                    .destinataireId(event.getCandidatId())
                    .destinataireEmail(resoudreEmailCandidat(event.getCandidatId()))
                    .type(TypeNotification.CHANGEMENT_STATUT_CANDIDATURE)
                    .contexte(Map.of(
                            "prenom", "Candidat",
                            "nouveauStatut", event.getNouveauStatut()))
                    .build();

            notificationService.creerEtEnvoyer(request);
        } catch (Exception e) {
            log.error("Erreur lors du traitement de l'evenement statut_change : {}", e.getMessage());
        }
    }

    /**
     * A remplacer par un appel WebClient reel vers l'Identity Service :
     * GET /api/utilisateurs/{id} -> recuperer email + prenom.
     */
    private String resoudreEmailCandidat(java.util.UUID candidatId) {
        return "candidat-" + candidatId + "@exemple.com";
    }
}
package com.talentai.notificationservice.listener.event;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class NouvelleCandidatureEvent {
    private UUID candidatureId;
    private UUID candidatId;
    private UUID offreId;
    private UUID cvId;
    private LocalDateTime dateSoumission;
}
package com.talentai.notificationservice.listener.event;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class StatutCandidatureChangeEvent {
    private UUID candidatureId;
    private UUID candidatId;
    private String ancienStatut;
    private String nouveauStatut;
    private LocalDateTime dateChangement;
}// src/main/java/com/talentai/notificationservice/config/KafkaConsumerConfig.java
package com.talentai.notificationservice.config;

import com.talentai.notificationservice.listener.event.EmailChangeRequestedEvent;
import com.talentai.notificationservice.listener.event.EmailVerificationEvent;
import com.talentai.notificationservice.listener.event.NouvelleCandidatureEvent;
import com.talentai.notificationservice.listener.event.PasswordResetRequestedEvent;
import com.talentai.notificationservice.listener.event.StatutCandidatureChangeEvent;
import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.annotation.EnableKafka;
import org.springframework.kafka.config.ConcurrentKafkaListenerContainerFactory;
import org.springframework.kafka.core.ConsumerFactory;
import org.springframework.kafka.core.DefaultKafkaConsumerFactory;
import org.springframework.kafka.support.serializer.JsonDeserializer;

import java.util.HashMap;
import java.util.Map;

@Configuration
@EnableKafka
public class KafkaConsumerConfig {

    @Value("${spring.kafka.bootstrap-servers}")
    private String bootstrapServers;

    // ===================== EmailVerificationEvent =====================
    @Bean
    public ConsumerFactory<String, EmailVerificationEvent> emailVerificationConsumerFactory() {
        Map<String, Object> props = new HashMap<>();
        props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        props.put(ConsumerConfig.GROUP_ID_CONFIG, "notification-service");
        props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);

        JsonDeserializer<EmailVerificationEvent> deserializer =
                new JsonDeserializer<>(EmailVerificationEvent.class);
        deserializer.addTrustedPackages("*");
        deserializer.setUseTypeHeaders(false);

        return new DefaultKafkaConsumerFactory<>(props, new StringDeserializer(), deserializer);
    }

    @Bean
    public ConcurrentKafkaListenerContainerFactory<String, EmailVerificationEvent>
    emailVerificationKafkaListenerContainerFactory() {
        ConcurrentKafkaListenerContainerFactory<String, EmailVerificationEvent> factory =
                new ConcurrentKafkaListenerContainerFactory<>();
        factory.setConsumerFactory(emailVerificationConsumerFactory());
        return factory;
    }

    // ===================== NouvelleCandidatureEvent =====================
    @Bean
    public ConsumerFactory<String, NouvelleCandidatureEvent> nouvelleCandidatureConsumerFactory() {
        Map<String, Object> props = new HashMap<>();
        props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        props.put(ConsumerConfig.GROUP_ID_CONFIG, "notification-service");
        props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);

        JsonDeserializer<NouvelleCandidatureEvent> deserializer =
                new JsonDeserializer<>(NouvelleCandidatureEvent.class);
        deserializer.addTrustedPackages("*");
        deserializer.setUseTypeHeaders(false);

        return new DefaultKafkaConsumerFactory<>(props, new StringDeserializer(), deserializer);
    }

    @Bean
    public ConcurrentKafkaListenerContainerFactory<String, NouvelleCandidatureEvent>
    nouvelleCandidatureKafkaListenerContainerFactory() {
        ConcurrentKafkaListenerContainerFactory<String, NouvelleCandidatureEvent> factory =
                new ConcurrentKafkaListenerContainerFactory<>();
        factory.setConsumerFactory(nouvelleCandidatureConsumerFactory());
        return factory;
    }

    // ===================== StatutCandidatureChangeEvent =====================
    @Bean
    public ConsumerFactory<String, StatutCandidatureChangeEvent> statutCandidatureConsumerFactory() {
        Map<String, Object> props = new HashMap<>();
        props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        props.put(ConsumerConfig.GROUP_ID_CONFIG, "notification-service");
        props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);

        JsonDeserializer<StatutCandidatureChangeEvent> deserializer =
                new JsonDeserializer<>(StatutCandidatureChangeEvent.class);
        deserializer.addTrustedPackages("*");
        deserializer.setUseTypeHeaders(false);

        return new DefaultKafkaConsumerFactory<>(props, new StringDeserializer(), deserializer);
    }

    @Bean
    public ConcurrentKafkaListenerContainerFactory<String, StatutCandidatureChangeEvent>
    statutCandidatureKafkaListenerContainerFactory() {
        ConcurrentKafkaListenerContainerFactory<String, StatutCandidatureChangeEvent> factory =
                new ConcurrentKafkaListenerContainerFactory<>();
        factory.setConsumerFactory(statutCandidatureConsumerFactory());
        return factory;
    }

    // ===================== PasswordResetRequestedEvent =====================
    @Bean
    public ConsumerFactory<String, PasswordResetRequestedEvent> passwordResetConsumerFactory() {
        Map<String, Object> props = new HashMap<>();
        props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        props.put(ConsumerConfig.GROUP_ID_CONFIG, "notification-service");
        props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);

        JsonDeserializer<PasswordResetRequestedEvent> deserializer =
                new JsonDeserializer<>(PasswordResetRequestedEvent.class);
        deserializer.addTrustedPackages("*");
        deserializer.setUseTypeHeaders(false);

        return new DefaultKafkaConsumerFactory<>(props, new StringDeserializer(), deserializer);
    }

    @Bean
    public ConcurrentKafkaListenerContainerFactory<String, PasswordResetRequestedEvent>
    passwordResetKafkaListenerContainerFactory() {
        ConcurrentKafkaListenerContainerFactory<String, PasswordResetRequestedEvent> factory =
                new ConcurrentKafkaListenerContainerFactory<>();
        factory.setConsumerFactory(passwordResetConsumerFactory());
        return factory;
    }

    // ✅ ===================== EmailChangeRequestedEvent (NOUVEAU) =====================
    @Bean
    public ConsumerFactory<String, EmailChangeRequestedEvent> emailChangeConsumerFactory() {
        Map<String, Object> props = new HashMap<>();
        props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        props.put(ConsumerConfig.GROUP_ID_CONFIG, "notification-service");
        props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);

        JsonDeserializer<EmailChangeRequestedEvent> deserializer =
                new JsonDeserializer<>(EmailChangeRequestedEvent.class);
        deserializer.addTrustedPackages("*");
        deserializer.setUseTypeHeaders(false);

        return new DefaultKafkaConsumerFactory<>(props, new StringDeserializer(), deserializer);
    }

    @Bean
    public ConcurrentKafkaListenerContainerFactory<String, EmailChangeRequestedEvent>
    emailChangeKafkaListenerContainerFactory() {
        ConcurrentKafkaListenerContainerFactory<String, EmailChangeRequestedEvent> factory =
                new ConcurrentKafkaListenerContainerFactory<>();
        factory.setConsumerFactory(emailChangeConsumerFactory());
        return factory;
    }
}package com.talentai.applicationservice.event;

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

package com.talentai.notificationservice.service.impl;

import com.talentai.notificationservice.dto.NotificationDTO;
import com.talentai.notificationservice.dto.NotificationRequestDTO;
import com.talentai.notificationservice.entity.CanalNotification;
import com.talentai.notificationservice.entity.FrequenceDigest;
import com.talentai.notificationservice.entity.Notification;
import com.talentai.notificationservice.exception.NotificationNotFoundException;
import com.talentai.notificationservice.mapper.NotificationMapper;
import com.talentai.notificationservice.repository.NotificationRepository;
import com.talentai.notificationservice.service.DigestNotificationService;
import com.talentai.notificationservice.service.EmailSender;
import com.talentai.notificationservice.service.NotificationService;
import com.talentai.notificationservice.service.PlageSilenceService;
import com.talentai.notificationservice.service.PreferenceNotificationService;
import com.talentai.notificationservice.service.TemplateEmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationMapper mapper;
    private final TemplateEmailService templateEmailService;
    private final EmailSender emailSender;
    private final PreferenceNotificationService preferenceNotificationService;
    private final PlageSilenceService plageSilenceService;
    private final DigestNotificationService digestNotificationService;

    private static final String LIEN_DESABONNEMENT_PAR_DEFAUT =
            "mailto:support@talentai.com?subject=Desabonnement";

    @Override
    public NotificationDTO creerEtEnvoyer(NotificationRequestDTO request) {
        CanalNotification canal = CanalNotification.EMAIL;

        // 1. Verifier que l'utilisateur autorise ce canal
        boolean canalAutorise = preferenceNotificationService.estCanalAutorise(
                request.getDestinataireId(), request.getType(), canal);

        if (!canalAutorise) {
            log.info("Canal {} desactive par l'utilisateur {} pour le type {} : notification ignoree",
                    canal, request.getDestinataireId(), request.getType());
            return null;
        }

        // 2. Préparer le contexte avec unsubscribe_link
        Map<String, Object> contexte = request.getContexte() != null
                ? new HashMap<>(request.getContexte())
                : new HashMap<>();
        String lienDesabonnement = String.valueOf(
                contexte.computeIfAbsent("unsubscribe_link", k -> LIEN_DESABONNEMENT_PAR_DEFAUT));

        // 3. Rendre le contenu
        String sujet = templateEmailService.rendreSujet(request.getType(), contexte);
        String contenu = templateEmailService.rendreCorps(request.getType(), contexte);

        // 4. Créer la notification
        Notification notification = Notification.builder()
                .destinataireId(request.getDestinataireId())
                .destinataireEmail(request.getDestinataireEmail())
                .type(request.getType())
                .canal(canal)
                .sujet(sujet)
                .contenuRendu(contenu)
                .build();

        Notification enregistree = notificationRepository.save(notification);

        // 5. Vérifier la plage de silence
        if (plageSilenceService.estActuellementEnPlageSilence(request.getDestinataireId())) {
            log.info("Utilisateur {} en plage de silence : notification {} mise en attente",
                    request.getDestinataireId(), enregistree.getId());
            digestNotificationService.ajouterAuDigest(enregistree, FrequenceDigest.QUOTIDIENNE);
            return mapper.toDTO(enregistree);
        }

        // 6. Envoi immédiat
        boolean succes = emailSender.envoyer(
                enregistree.getDestinataireEmail(),
                enregistree.getSujet(),
                enregistree.getContenuRendu(),
                lienDesabonnement);

        if (succes) {
            enregistree.marquerEnvoyee();
        } else {
            enregistree.marquerEchouee("Echec lors de l'appel au serveur SMTP");
        }
        notificationRepository.save(enregistree);

        return mapper.toDTO(enregistree);
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationDTO> getHistorique(UUID destinataireId) {
        return mapper.toDTOList(
                notificationRepository.findByDestinataireIdOrderByDateCreationDesc(destinataireId));
    }

    @Override
    @Transactional(readOnly = true)
    public NotificationDTO getStatut(UUID notificationId) {
        Notification notification = trouverOuLever(notificationId);
        return mapper.toDTO(notification);
    }

    @Override
    public NotificationDTO renvoyer(UUID notificationId) {
        Notification notification = trouverOuLever(notificationId);

        if (!notification.peutEtreRenvoyee()) {
            throw new IllegalStateException(
                    "Cette notification ne peut pas etre renvoyee (deja envoyee ou nombre max de tentatives atteint)");
        }

        boolean succes = emailSender.envoyer(
                notification.getDestinataireEmail(),
                notification.getSujet(),
                notification.getContenuRendu(),
                LIEN_DESABONNEMENT_PAR_DEFAUT);

        if (succes) {
            notification.marquerEnvoyee();
        } else {
            notification.marquerEchouee("Nouvel echec lors de la tentative de renvoi");
        }

        Notification sauvegardee = notificationRepository.save(notification);
        return mapper.toDTO(sauvegardee);
    }

    private Notification trouverOuLever(UUID id) {
        return notificationRepository.findById(id)
                .orElseThrow(() -> new NotificationNotFoundException(id));
    }
}package com.talentai.notificationservice.service;

import com.talentai.notificationservice.entity.*;
import com.talentai.notificationservice.repository.DigestNotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class DigestNotificationService {

    private final DigestNotificationRepository digestRepository;
    private final EmailSender emailSender;

    /**
     * Ajoute une notification au digest de l'utilisateur au lieu de l'envoyer immediatement.
     * Cree le digest s'il n'existe pas encore.
     */
    public void ajouterAuDigest(Notification notification, FrequenceDigest frequence) {
        DigestNotification digest = digestRepository
                .findByUtilisateurIdAndType(notification.getDestinataireId(), notification.getType())
                .orElseGet(() -> DigestNotification.builder()
                        .utilisateurId(notification.getDestinataireId())
                        .type(notification.getType())
                        .frequence(frequence)
                        .prochaineDateEnvoi(calculerProchaineDateEnvoi(frequence))
                        .build());

        digest.ajouterNotification(notification);
        digestRepository.save(digest);
        log.info("Notification {} ajoutee au digest {} de l'utilisateur {}",
                notification.getId(), digest.getFrequence(), notification.getDestinataireId());
    }

    /**
     * Tache planifiee (voir DigestSchedulerService) : envoie tous les digests
     * dont la date d'envoi est depassee, puis les reinitialise.
     */
    public void envoyerDigestsEnAttente() {
        List<DigestNotification> digestsAEnvoyer =
                digestRepository.findByProchaineDateEnvoiBefore(LocalDateTime.now());

        for (DigestNotification digest : digestsAEnvoyer) {
            if (digest.getNotificationsAgregees().isEmpty()) {
                digest.reinitialiser(calculerProchaineDateEnvoi(digest.getFrequence()));
                digestRepository.save(digest);
                continue;
            }

            String contenu = digest.genererContenuAgrege();
            // Dans une version reelle, on recupererait l'email via l'Identity Service.
            String emailDestinataire = "utilisateur-" + digest.getUtilisateurId() + "@exemple.com";

            boolean succes = emailSender.envoyer(emailDestinataire,
                    "Votre resume TalentAI", contenu,
                    "mailto:support@talentai.com?subject=Desabonnement");

            if (succes) {
                digest.reinitialiser(calculerProchaineDateEnvoi(digest.getFrequence()));
                digestRepository.save(digest);
            } else {
                log.warn("Echec de l'envoi du digest pour l'utilisateur {}", digest.getUtilisateurId());
            }
        }
    }

    private LocalDateTime calculerProchaineDateEnvoi(FrequenceDigest frequence) {
        return switch (frequence) {
            case QUOTIDIENNE -> LocalDateTime.now().plusDays(1);
            case HEBDOMADAIRE -> LocalDateTime.now().plusWeeks(1);
            case DESACTIVEE -> LocalDateTime.now().plusYears(100); // n'enverra jamais
        };
    }
}tu doit savoir que email virificationet changement pass wordse envoi deja