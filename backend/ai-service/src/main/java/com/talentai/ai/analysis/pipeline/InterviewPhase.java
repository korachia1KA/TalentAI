// src/main/java/com/talentai/ai/analysis/pipeline/InterviewPhase.java
package com.talentai.ai.analysis.pipeline;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.talentai.ai.analysis.core.AISystemContext;
import com.talentai.ai.analysis.layers.PromptLayer;
import com.talentai.ai.analysis.model.InterviewGuide;
import com.talentai.ai.analysis.utils.JsonUtils;
import com.talentai.ai.analysis.utils.LanguageUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class InterviewPhase {

    private final ChatClient chatClient;
    private final PromptLayer promptLayer;
    private final ObjectMapper objectMapper;
    private final JsonUtils jsonUtils;
    private final LanguageUtils languageUtils;

    public InterviewGuide execute(AISystemContext context) {
        log.info("📋 Interview phase - Generating interview guide");

        // ✅ Détecter la langue
        String detectedLanguage = languageUtils.detectLanguage(context.getJobDescription());
        log.info("🌐 Langue du guide d'entretien: {}", languageUtils.getLanguageLabel(detectedLanguage));

        try {
            String guidePrompt = promptLayer.buildInterviewGuidePrompt(context, detectedLanguage);

            String response = chatClient.prompt()
                    .messages(
                            new SystemMessage(buildInterviewSystemPrompt(detectedLanguage)),
                            new UserMessage(guidePrompt)
                    )
                    .call()
                    .content();

            String cleanJson = jsonUtils.extractJson(response);

            log.info("📋 JSON extrait par InterviewAgent: {}", cleanJson);

            if (cleanJson == null || cleanJson.isEmpty() || cleanJson.equals("{}")) {
                log.warn("⚠️ Aucun JSON valide pour le guide, fallback");
                return createDefaultInterviewGuide();
            }

            InterviewGuide interviewGuide = objectMapper.readValue(cleanJson, InterviewGuide.class);

            // Fallback pour les champs null
            if (interviewGuide.getTechnicalQuestions() == null) {
                interviewGuide.setTechnicalQuestions(List.of(
                        "Quelles sont vos compétences techniques principales ?",
                        "Pouvez-vous décrire un projet technique complexe que vous avez réalisé ?"
                ));
            }
            if (interviewGuide.getBehavioralQuestions() == null) {
                interviewGuide.setBehavioralQuestions(List.of(
                        "Décrivez une situation où vous avez dû gérer un conflit en équipe.",
                        "Comment gérez-vous les délais serrés ?"
                ));
            }
            if (interviewGuide.getProbingQuestions() == null) {
                interviewGuide.setProbingQuestions(List.of());
            }
            if (interviewGuide.getRedFlags() == null) {
                interviewGuide.setRedFlags(List.of());
            }
            if (interviewGuide.getGreenFlags() == null) {
                interviewGuide.setGreenFlags(List.of());
            }
            if (interviewGuide.getScoringRubric() == null) {
                interviewGuide.setScoringRubric(Map.of(
                        "Compétences techniques", "60%",
                        "Soft Skills", "40%"
                ));
            }
            if (interviewGuide.getOverallStrategy() == null || interviewGuide.getOverallStrategy().isEmpty()) {
                interviewGuide.setOverallStrategy("Évaluer les compétences techniques et l'expérience pertinente.");
            }

            log.info("📋 Résultat InterviewAgent:");
            log.info("   Technical Questions: {}", interviewGuide.getTechnicalQuestions());
            log.info("   Behavioral Questions: {}", interviewGuide.getBehavioralQuestions());
            log.info("   Overall Strategy: {}", interviewGuide.getOverallStrategy());
            log.info("   Langue: {}", languageUtils.getLanguageLabel(detectedLanguage));

            log.info("✅ Interview phase completed - Technical: {}, Behavioral: {}",
                    interviewGuide.getTechnicalQuestions() != null ?
                            interviewGuide.getTechnicalQuestions().size() : 0,
                    interviewGuide.getBehavioralQuestions() != null ?
                            interviewGuide.getBehavioralQuestions().size() : 0);

            return interviewGuide;

        } catch (Exception e) {
            log.error("❌ Interview phase failed: {}", e.getMessage());
            return createDefaultInterviewGuide();
        }
    }

    private String buildInterviewSystemPrompt(String detectedLanguage) {
        boolean isFrench = "fr".equals(detectedLanguage);

        if (isFrench) {
            return """
                Vous êtes un coach d'entretien expert.
                Générez un guide d'entretien personnalisé.

                RÈGLES:
                1. RÉPONDEZ UNIQUEMENT EN JSON VALIDE.
                2. AUCUN TEXTE SUPPLÉMENTAIRE.
                3. UNIQUEMENT DU JSON.

                FORMAT DE SORTIE:
                {
                  "technicalQuestions": ["Q1", "Q2", "Q3"],
                  "probingQuestions": ["Q1", "Q2"],
                  "behavioralQuestions": ["Q1", "Q2", "Q3"],
                  "redFlags": ["Flag1", "Flag2"],
                  "greenFlags": ["Flag1", "Flag2"],
                  "scoringRubric": {"criteria1": "weight/description"},
                  "overallStrategy": "Résumé de la stratégie d'entretien"
                }
                """;
        }

        return """
            You are an expert interview coach.
            Generate a tailored interview guide.

            RULES:
            1. RESPOND WITH VALID JSON ONLY.
            2. NO EXTRA TEXT.
            3. ONLY OUTPUT JSON.

            OUTPUT FORMAT:
            {
              "technicalQuestions": ["Q1", "Q2", "Q3"],
              "probingQuestions": ["Q1", "Q2"],
              "behavioralQuestions": ["Q1", "Q2", "Q3"],
              "redFlags": ["Flag1", "Flag2"],
              "greenFlags": ["Flag1", "Flag2"],
              "scoringRubric": {"criteria1": "weight/description"},
              "overallStrategy": "Interview strategy summary"
            }
            """;
    }

    private InterviewGuide createDefaultInterviewGuide() {
        return InterviewGuide.builder()
                .technicalQuestions(List.of(
                        "Quelles sont vos compétences techniques principales ?",
                        "Pouvez-vous décrire un projet technique complexe que vous avez réalisé ?"
                ))
                .probingQuestions(List.of())
                .behavioralQuestions(List.of(
                        "Décrivez une situation où vous avez dû gérer un conflit en équipe.",
                        "Comment gérez-vous les délais serrés ?"
                ))
                .redFlags(List.of())
                .greenFlags(List.of())
                .scoringRubric(Map.of(
                        "Compétences techniques", "60%",
                        "Soft Skills", "40%"
                ))
                .overallStrategy("Évaluer les compétences techniques et l'expérience pertinente.")
                .build();
    }
}