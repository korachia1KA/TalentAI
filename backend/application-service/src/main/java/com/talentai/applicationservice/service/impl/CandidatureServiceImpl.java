package com.talentai.applicationservice.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.talentai.applicationservice.dto.*;
import com.talentai.applicationservice.entity.*;
import com.talentai.applicationservice.event.CandidatureEvent;
import com.talentai.applicationservice.event.EventPublisher;
import com.talentai.applicationservice.event.NouvelleCandidatureEvent;
import com.talentai.applicationservice.event.StatutCandidatureChangeEvent;
import com.talentai.applicationservice.exception.*;
import com.talentai.applicationservice.mapper.CandidatureMapper;
import com.talentai.applicationservice.repository.*;
import com.talentai.applicationservice.service.CandidatureService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CandidatureServiceImpl implements CandidatureService {

    private final CandidatureRepository candidatureRepository;
    private final NoteInterneRepository noteInterneRepository;
    private final AnalyseMLRepository analyseMLRepository;
    private final EntretienRepository entretienRepository;
    private final CandidatureMapper mapper;
    private final EventPublisher eventPublisher;
    private final ObjectMapper objectMapper;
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

        // ✅ Récupérer les infos
        String candidatEmail = dto.getCandidatEmail();
        String candidatPrenom = dto.getCandidatPrenom();
        String candidatNom = dto.getCandidatNom();
        UUID recruteurId = dto.getRecruteurId();
        String recruteurEmail = dto.getRecruteurEmail();
        String recruteurPrenom = dto.getRecruteurPrenom();
        String offreTitre = dto.getOffreTitre();

        // Construire l'événement
        NouvelleCandidatureEvent event = NouvelleCandidatureEvent.builder()
                .candidatureId(enregistree.getId())
                .candidatId(enregistree.getCandidatId())
                .offreId(enregistree.getOffreId())
                .cvId(enregistree.getCvId())
                .lettreMotivationId(enregistree.getLettreMotivationId())
                .dateSoumission(enregistree.getDateSoumission())
                .candidatEmail(candidatEmail)
                .candidatPrenom(candidatPrenom)
                .candidatNom(candidatNom)
                .recruteurId(recruteurId)
                .recruteurEmail(recruteurEmail)
                .recruteurPrenom(recruteurPrenom)
                .offreTitre(offreTitre)
                .build();

        // ✅ Envoyer l'événement APRÈS le commit
        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {
                    @Override
                    public void afterCommit() {
                        eventPublisher.publierNouvelleCandidature(event);
                        log.info("📤 Événement candidature.creee envoyé (après commit)");
                    }
                }
        );

        // Événement Dashboard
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

        String candidatEmail = dto.getCandidatEmail();
        String candidatPrenom = dto.getCandidatPrenom();

        StatutCandidatureChangeEvent event = StatutCandidatureChangeEvent.builder()
                .candidatureId(sauvegardee.getId())
                .candidatId(sauvegardee.getCandidatId())
                .recruteurId(recruteurId)
                .ancienStatut(ancienStatut)
                .nouveauStatut(sauvegardee.getStatut())
                .dateChangement(sauvegardee.getDateDerniereModification())
                .candidatEmail(candidatEmail)
                .candidatPrenom(candidatPrenom)
                .build();

        eventPublisher.publierChangementStatut(event);
        log.info("📤 Événement candidature.statut_change envoyé avec email: {}", candidatEmail);

        // Événement Dashboard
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

    @Override
    @Transactional
    public void supprimerCandidature(UUID candidatureId, UUID utilisateurId) {
        log.info("🗑️ Suppression de la candidature: {} par l'utilisateur: {}", candidatureId, utilisateurId);

        Candidature candidature = trouverOuLever(candidatureId);

        if (!candidature.getCandidatId().equals(utilisateurId)) {
            throw new AccesNonAutoriseException("Vous n'êtes pas autorisé à supprimer cette candidature");
        }

        if (candidature.getStatut() != StatutCandidature.EN_ATTENTE) {
            throw new IllegalStateException("Impossible de supprimer une candidature avec le statut: " + candidature.getStatut());
        }

        // ============================================================
        // ✅ 1. SUPPRIMER LES ANALYSES ML
        // ============================================================
        try {
            List<AnalyseML> analyses = analyseMLRepository.findByCandidatureId(candidatureId);
            if (!analyses.isEmpty()) {
                analyseMLRepository.deleteAll(analyses);
                log.info("🗑️ {} analyse(s) ML supprimée(s) pour la candidature: {}", analyses.size(), candidatureId);
            }
        } catch (Exception e) {
            log.warn("⚠️ Erreur lors de la suppression des analyses ML: {}", e.getMessage());
        }

        // ============================================================
        // ✅ 2. SUPPRIMER LE RAPPORT IA AVEC CASCADE
        // ============================================================
        try {
            if (candidature.getRapportAnalyseIA() != null) {
                // La cascade CascadeType.ALL va supprimer automatiquement :
                // - ScoreMatching (Embedded)
                // - ProfilComportemental (Embedded)
                // - GuideEntretien (OneToOne avec cascade)
                // - Et toutes les ElementCollection associées
                log.info("🗑️ Suppression du rapport IA pour la candidature: {}", candidatureId);
                // On ne fait rien explicitement, Hibernate va gérer la suppression en cascade
                // car nous allons supprimer la candidature elle-même
            }
        } catch (Exception e) {
            log.warn("⚠️ Erreur lors de la suppression du rapport IA: {}", e.getMessage());
        }

        // ============================================================
        // ✅ 3. SUPPRIMER LES ENTRETIENS
        // ============================================================
        try {
            List<Entretien> entretiens = entretienRepository.findByCandidatureId(candidatureId);
            if (!entretiens.isEmpty()) {
                entretienRepository.deleteAll(entretiens);
                log.info("🗑️ {} entretien(s) supprimé(s) pour la candidature: {}", entretiens.size(), candidatureId);
            }
        } catch (Exception e) {
            log.warn("⚠️ Erreur lors de la suppression des entretiens: {}", e.getMessage());
        }

        // ============================================================
        // ✅ 4. SUPPRIMER LES NOTES INTERNES
        // ============================================================
        try {
            noteInterneRepository.deleteByCandidatureId(candidatureId);
            log.info("🗑️ Notes internes supprimées pour la candidature: {}", candidatureId);
        } catch (Exception e) {
            log.warn("⚠️ Erreur lors de la suppression des notes internes: {}", e.getMessage());
        }

        // ============================================================
        // ✅ 5. SUPPRIMER LA CANDIDATURE (avec cascade sur rapport IA)
        // ============================================================
        candidatureRepository.delete(candidature);
        log.info("✅ Candidature {} supprimée avec succès (toutes les données IA associées)", candidatureId);
    }

    @Override
    @Transactional
    public void sauvegarderReponseComplete(UUID candidatureId, AnalyseCompleteDTO reponse) {
        log.info("📊 Sauvegarde de la réponse complète pour la candidature: {}", candidatureId);

        Candidature candidature = candidatureRepository.findById(candidatureId)
                .orElseThrow(() -> new CandidatureNotFoundException(candidatureId));

        // ============================================================
        // 1. RAPPORT ANALYSE IA
        // ============================================================
        RapportAnalyseIA rapport = candidature.getRapportAnalyseIA();
        if (rapport == null) {
            rapport = RapportAnalyseIA.builder()
                    .candidature(candidature)
                    .dateExecution(LocalDateTime.now())
                    .versionModele(reponse.getModeleUtilise())
                    .build();
            candidature.attacherRapportAnalyseIA(rapport);
        }

        // ============================================================
        // 2. SCORE MATCHING
        // ============================================================
        ScoreMatching scoreMatching = ScoreMatching.builder()
                .scoreTechnique(reponse.getScoreTechnique())
                .justificationTextuelle(reponse.getJustification())
                .competencesValidees(reponse.getCompetencesValidees() != null ?
                        reponse.getCompetencesValidees() : new ArrayList<>())
                .competencesManquantes(reponse.getCompetencesManquantes() != null ?
                        reponse.getCompetencesManquantes() : new ArrayList<>())
                .build();
        rapport.setScoreMatching(scoreMatching);

        // ============================================================
        // 3. PROFIL COMPORTEMENTAL
        // ============================================================
        ProfilComportemental profil = ProfilComportemental.builder()
                .alignementCulturel(reponse.getAlignementCulturel())
                .softSkillsDetectees(reponse.getSoftSkillsDetectees() != null ?
                        reponse.getSoftSkillsDetectees() : new ArrayList<>())
                .syntheseLettre(reponse.getSyntheseSoftSkills())
                .build();
        rapport.setProfilComportemental(profil);

        // ============================================================
        // 4. GUIDE D'ENTRETIEN
        // ============================================================
        if (reponse.getQuestionsTechniques() != null || reponse.getQuestionsComportementales() != null) {
            GuideEntretien guide = rapport.getGuideEntretien();
            if (guide == null) {
                guide = GuideEntretien.builder()
                        .rapportAnalyseIA(rapport)
                        .build();
                rapport.setGuideEntretien(guide);
            }

            guide.setQuestionsTechniques(reponse.getQuestionsTechniques() != null ?
                    reponse.getQuestionsTechniques() : new ArrayList<>());
            guide.setQuestionsComportementales(reponse.getQuestionsComportementales() != null ?
                    reponse.getQuestionsComportementales() : new ArrayList<>());
            guide.setQuestionsApprofondissement(reponse.getQuestionsApprofondissement() != null ?
                    reponse.getQuestionsApprofondissement() : new ArrayList<>());
            guide.setPointsForts(reponse.getPointsForts() != null ?
                    reponse.getPointsForts() : new ArrayList<>());
            guide.setZonesOmbre(reponse.getZonesOmbre() != null ?
                    reponse.getZonesOmbre() : new ArrayList<>());
            guide.setCompetencesEvaluer(reponse.getCompetencesEvaluer() != null ?
                    reponse.getCompetencesEvaluer() : new ArrayList<>());
            guide.setStrategieGlobale(reponse.getStrategieGlobale());
            guide.setNiveauDifficulte(reponse.getNiveauDifficulte());
            guide.setDureeEstimee(reponse.getDureeEstimee());

            try {
                String json = objectMapper.writeValueAsString(guide);
                guide.setDonneesJson(json);
            } catch (Exception e) {
                log.warn("⚠️ Impossible de sérialiser le guide: {}", e.getMessage());
            }
        }

        // ============================================================
        // 5. RÉPONSE COMPLÈTE EN JSON
        // ============================================================
        try {
            String jsonComplet = objectMapper.writeValueAsString(reponse);
            rapport.setReponseCompleteJson(jsonComplet);
        } catch (Exception e) {
            log.warn("⚠️ Impossible de sérialiser la réponse complète: {}", e.getMessage());
        }

        // ============================================================
        // 6. SYNTHÈSE GLOBALE
        // ============================================================
        rapport.setScoreGlobal(reponse.getScoreGlobal());
        rapport.setRecommandationFinale(reponse.getRecommandationFinale());
        rapport.setResumeGlobal(reponse.getResumeCandidat());
        rapport.setRagUtilise(reponse.getRagUtilise());
        rapport.setMcpUtilise(reponse.getMcpUtilise());
        rapport.setFineTuningUtilise(reponse.getFineTuningUtilise());
        rapport.setTempsAnalyseMs(reponse.getTempsAnalyseMs());
        rapport.setVersionModele(reponse.getModeleUtilise());

        // ============================================================
        // 7. SAUVEGARDE
        // ============================================================
        candidatureRepository.save(candidature);
        log.info("✅ Réponse complète sauvegardée pour la candidature: {}", candidatureId);
    }

    @Override
    @Transactional(readOnly = true)
    public AnalyseCompleteDTO getAnalyseComplete(UUID candidatureId) {
        log.info("📊 Récupération de l'analyse complète pour la candidature: {}", candidatureId);

        Candidature candidature = candidatureRepository.findById(candidatureId)
                .orElseThrow(() -> new CandidatureNotFoundException(candidatureId));

        RapportAnalyseIA rapport = candidature.getRapportAnalyseIA();
        if (rapport == null || !rapport.aReponseComplete()) {
            return null;
        }

        try {
            return objectMapper.readValue(rapport.getReponseCompleteJson(), AnalyseCompleteDTO.class);
        } catch (Exception e) {
            log.error("❌ Erreur lors de la désérialisation de l'analyse: {}", e.getMessage());
            return null;
        }
    }

    private Candidature trouverOuLever(UUID candidatureId) {
        return candidatureRepository.findById(candidatureId)
                .orElseThrow(() -> new CandidatureNotFoundException(candidatureId));
    }
}