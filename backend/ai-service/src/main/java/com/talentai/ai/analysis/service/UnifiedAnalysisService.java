package com.talentai.ai.analysis.service;

import com.talentai.ai.analysis.client.FileServiceClient;
import com.talentai.ai.analysis.client.ApplicationServiceClient;
import com.talentai.ai.analysis.core.AISystemContext;
import com.talentai.ai.analysis.core.AISystemResponse;
import com.talentai.ai.analysis.dto.AnalyseCompleteDTO;
import com.talentai.ai.analysis.event.AIAnalysisCompletedEvent;
import com.talentai.ai.analysis.pipeline.AnalysisPipeline;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class UnifiedAnalysisService {

    private final FileServiceClient fileServiceClient;
    private final AnalysisPipeline analysisPipeline;
    private final ApplicationServiceClient applicationServiceClient;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    // ============================================================
    // ANALYSE AVEC URLs
    // ============================================================
    public AISystemResponse analyzeWithUrls(
            UUID candidatureId,
            String cvUrl,
            String lettreUrl,
            String jobDescription,
            String jobTitle,
            UUID recruteurId,
            UUID candidatId,
            String recruteurEmail,
            String recruteurPrenom,
            String candidatPrenom,
            String candidatNom,
            UUID offreId,
            String offreTitre
    ) {
        log.info("🚀 Analyse avec URLs pour candidature: {}", candidatureId);

        String resumeText = fileServiceClient.extractTextFromUrl(cvUrl);
        String motivationLetter = null;
        if (lettreUrl != null && !lettreUrl.isEmpty()) {
            motivationLetter = fileServiceClient.extractTextFromUrl(lettreUrl);
        }

        AISystemResponse response = executePipeline(
                candidatureId, resumeText, motivationLetter,
                jobDescription, jobTitle, recruteurId, candidatId,
                recruteurEmail, recruteurPrenom, candidatPrenom, candidatNom,
                offreId, offreTitre
        );

        sauvegarderDansApplicationService(candidatureId, response);
        publierEvenementAnalyse(response, candidatureId, recruteurId, recruteurEmail,
                recruteurPrenom, candidatId, candidatPrenom, candidatNom,
                offreId, offreTitre);

        return response;
    }

    // ============================================================
    // ANALYSE AVEC FILE IDs
    // ============================================================
    public AISystemResponse analyzeWithFileIds(
            UUID candidatureId,
            UUID cvFileId,
            UUID lettreFileId,
            String jobDescription,
            String jobTitle,
            UUID recruteurId,
            UUID candidatId,
            String recruteurEmail,
            String recruteurPrenom,
            String candidatPrenom,
            String candidatNom,
            UUID offreId,
            String offreTitre
    ) {
        log.info("📁 Analyse avec File IDs pour candidature: {}", candidatureId);

        String resumeText = fileServiceClient.extractTextFromFileId(cvFileId);
        String motivationLetter = null;
        if (lettreFileId != null) {
            motivationLetter = fileServiceClient.extractTextFromFileId(lettreFileId);
        }

        AISystemResponse response = executePipeline(
                candidatureId, resumeText, motivationLetter,
                jobDescription, jobTitle, recruteurId, candidatId,
                recruteurEmail, recruteurPrenom, candidatPrenom, candidatNom,
                offreId, offreTitre
        );

        sauvegarderDansApplicationService(candidatureId, response);
        publierEvenementAnalyse(response, candidatureId, recruteurId, recruteurEmail,
                recruteurPrenom, candidatId, candidatPrenom, candidatNom,
                offreId, offreTitre);

        return response;
    }

    // ============================================================
    // ANALYSE AVEC TEXTE DIRECT
    // ============================================================
    public AISystemResponse analyzeWithText(
            UUID candidatureId,
            String resumeText,
            String motivationLetter,
            String jobDescription,
            String jobTitle,
            UUID recruteurId,
            UUID candidatId,
            String recruteurEmail,
            String recruteurPrenom,
            String candidatPrenom,
            String candidatNom,
            UUID offreId,
            String offreTitre
    ) {
        log.info("📝 Analyse avec texte direct pour candidature: {}", candidatureId);

        AISystemResponse response = executePipeline(
                candidatureId, resumeText, motivationLetter,
                jobDescription, jobTitle, recruteurId, candidatId,
                recruteurEmail, recruteurPrenom, candidatPrenom, candidatNom,
                offreId, offreTitre
        );

        sauvegarderDansApplicationService(candidatureId, response);
        publierEvenementAnalyse(response, candidatureId, recruteurId, recruteurEmail,
                recruteurPrenom, candidatId, candidatPrenom, candidatNom,
                offreId, offreTitre);

        return response;
    }

    // ============================================================
    // PIPELINE
    // ============================================================
    private AISystemResponse executePipeline(
            UUID candidatureId,
            String resumeText,
            String motivationLetter,
            String jobDescription,
            String jobTitle,
            UUID recruteurId,
            UUID candidatId,
            String recruteurEmail,
            String recruteurPrenom,
            String candidatPrenom,
            String candidatNom,
            UUID offreId,
            String offreTitre
    ) {
        AISystemContext context = AISystemContext.builder()
                .sessionId(UUID.randomUUID().toString())
                .candidatureId(candidatureId)
                .recruteurId(recruteurId)
                .candidatId(candidatId)
                .resumeText(resumeText)
                .motivationLetter(motivationLetter)
                .jobDescription(jobDescription)
                .jobTitle(jobTitle)
                .build();

        // Stocker les informations supplémentaires pour l'événement Kafka
        context.addMetadata("recruteurEmail", recruteurEmail);
        context.addMetadata("recruteurPrenom", recruteurPrenom);
        context.addMetadata("candidatPrenom", candidatPrenom);
        context.addMetadata("candidatNom", candidatNom);
        context.addMetadata("offreId", offreId);
        context.addMetadata("offreTitre", offreTitre);

        return analysisPipeline.execute(context);
    }

    // ============================================================
    // SAUVEGARDE DANS APPLICATION SERVICE
    // ============================================================
    private void sauvegarderDansApplicationService(UUID candidatureId, AISystemResponse response) {
        try {
            AnalyseCompleteDTO dto = buildAnalyseCompleteDTO(response, candidatureId);
            applicationServiceClient.sauvegarderAnalyse(candidatureId, dto);
            log.info("✅ Analyse sauvegardée dans Application Service pour candidature: {}", candidatureId);
        } catch (Exception e) {
            log.error("❌ Erreur sauvegarde dans Application Service: {}", e.getMessage());
        }
    }

    // ============================================================
    // PUBLICATION DE L'ÉVÉNEMENT KAFKA
    // ============================================================
    private void publierEvenementAnalyse(
            AISystemResponse response,
            UUID candidatureId,
            UUID recruteurId,
            String recruteurEmail,
            String recruteurPrenom,
            UUID candidatId,
            String candidatPrenom,
            String candidatNom,
            UUID offreId,
            String offreTitre
    ) {
        try {
            AIAnalysisCompletedEvent event = AIAnalysisCompletedEvent.builder()
                    .candidatureId(candidatureId)
                    .recruteurId(recruteurId)
                    .recruteurEmail(recruteurEmail)
                    .recruteurPrenom(recruteurPrenom)
                    .candidatId(candidatId)
                    .candidatPrenom(candidatPrenom)
                    .candidatNom(candidatNom)
                    .offreId(offreId)
                    .offreTitre(offreTitre)
                    .score(response.getOverallScore())
                    .niveau(response.getMatchAnalysis() != null ?
                            response.getMatchAnalysis().getConfidenceLevel() : "MOYEN")
                    .build();

            kafkaTemplate.send("ai.analysis.completed", event);
            log.info("📤 Événement AI analysis completed publié pour la candidature {}", candidatureId);
        } catch (Exception e) {
            log.error("❌ Échec de la publication de l'événement AI analysis completed", e);
        }
    }

    // ============================================================
    // BUILD DTO
    // ============================================================
    private AnalyseCompleteDTO buildAnalyseCompleteDTO(AISystemResponse response, UUID candidatureId) {
        return AnalyseCompleteDTO.builder()
                // Score Matching
                .scoreTechnique(response.getMatchAnalysis() != null ?
                        response.getMatchAnalysis().getScore() : 0.0)
                .justification(response.getMatchAnalysis() != null ?
                        response.getMatchAnalysis().getJustification() : "")
                .competencesValidees(response.getMatchAnalysis() != null ?
                        response.getMatchAnalysis().getMatchingSkills() : null)
                .competencesManquantes(response.getMatchAnalysis() != null ?
                        response.getMatchAnalysis().getMissingSkills() : null)
                .competencesPartielles(response.getMatchAnalysis() != null ?
                        response.getMatchAnalysis().getPartialSkills() : null)
                .recommandation(response.getMatchAnalysis() != null ?
                        response.getMatchAnalysis().getRecommendation() : "REVIEW")

                // Soft Skills
                .alignementCulturel(response.getSoftSkills() != null ?
                        response.getSoftSkills().getCulturalAlignment() : 50.0)
                .softSkillsDetectees(response.getSoftSkills() != null ?
                        response.getSoftSkills().getSoftSkillsDetected() : null)
                .forces(response.getSoftSkills() != null ?
                        response.getSoftSkills().getStrengths() : null)
                .faiblesses(response.getSoftSkills() != null ?
                        response.getSoftSkills().getWeaknesses() : null)
                .syntheseSoftSkills(response.getSoftSkills() != null ?
                        response.getSoftSkills().getSynthesis() : "")

                // Guide Entretien
                .questionsTechniques(response.getInterviewGuide() != null ?
                        response.getInterviewGuide().getTechnicalQuestions() : null)
                .questionsApprofondissement(response.getInterviewGuide() != null ?
                        response.getInterviewGuide().getProbingQuestions() : null)
                .questionsComportementales(response.getInterviewGuide() != null ?
                        response.getInterviewGuide().getBehavioralQuestions() : null)
                .pointsForts(response.getInterviewGuide() != null ?
                        response.getInterviewGuide().getGreenFlags() : null)
                .zonesOmbre(response.getInterviewGuide() != null ?
                        response.getInterviewGuide().getRedFlags() : null)
                .strategieGlobale(response.getInterviewGuide() != null ?
                        response.getInterviewGuide().getOverallStrategy() : "")
                .niveauDifficulte("MOYEN")
                .dureeEstimee(45)

                // Synthèse
                .scoreGlobal(response.getOverallScore())
                .recommandationFinale(response.getRecommendation())
                .resumeCandidat(response.getSummary())
                .modeleUtilise(response.getModelUsed())
                .tempsAnalyseMs(response.getProcessingTimeMs())
                .ragUtilise(response.isRagUsed())
                .mcpUtilise(response.isMcpUsed())
                .fineTuningUtilise(response.isFineTuningUsed())

                // Métadonnées
                .sessionId(response.getSessionId())
                .candidatureId(candidatureId.toString())
                .niveauConfiance(response.getMatchAnalysis() != null ?
                        response.getMatchAnalysis().getConfidenceLevel() : "MEDIUM")
                .estimationPrecision(response.getMatchAnalysis() != null ?
                        response.getMatchAnalysis().getEstimatedAccuracy() : 0.8)
                .build();
    }
}