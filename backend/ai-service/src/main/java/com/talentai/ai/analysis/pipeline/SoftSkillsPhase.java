// src/main/java/com/talentai/ai/analysis/pipeline/SoftSkillsPhase.java
package com.talentai.ai.analysis.pipeline;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.talentai.ai.analysis.core.AISystemContext;
import com.talentai.ai.analysis.layers.PromptLayer;
import com.talentai.ai.analysis.model.SoftSkillsAnalysis;
import com.talentai.ai.analysis.utils.JsonUtils;
import com.talentai.ai.analysis.utils.LanguageUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.stereotype.Component;

import java.util.ArrayList;

@Component
@RequiredArgsConstructor
@Slf4j
public class SoftSkillsPhase {

    private final ChatClient chatClient;
    private final PromptLayer promptLayer;
    private final ObjectMapper objectMapper;
    private final JsonUtils jsonUtils;
    private final LanguageUtils languageUtils;

    public SoftSkillsAnalysis execute(AISystemContext context) {
        log.info("❤️ Soft skills phase - Evaluating soft skills and cultural fit");

        // ✅ Détecter la langue
        String detectedLanguage = languageUtils.detectLanguage(context.getJobDescription());
        log.info("🌐 Langue des soft skills: {}", languageUtils.getLanguageLabel(detectedLanguage));

        try {
            String softSkillsPrompt = promptLayer.buildSoftSkillsPrompt(context, detectedLanguage);

            String response = chatClient.prompt()
                    .messages(
                            new SystemMessage(buildSoftSkillsSystemPrompt(detectedLanguage)),
                            new UserMessage(softSkillsPrompt)
                    )
                    .call()
                    .content();

            String cleanJson = jsonUtils.extractJson(response);

            log.info("❤️ JSON extrait par SoftSkillsAgent: {}", cleanJson);

            if (cleanJson == null || cleanJson.isEmpty() || cleanJson.equals("{}")) {
                log.warn("⚠️ Aucun JSON valide pour les soft skills, fallback");
                return createDefaultSoftSkillsAnalysis();
            }

            SoftSkillsAnalysis softSkills = objectMapper.readValue(cleanJson, SoftSkillsAnalysis.class);

            // Fallback pour les champs null
            if (softSkills.getCulturalAlignment() == null) softSkills.setCulturalAlignment(50.0);
            if (softSkills.getSoftSkillsDetected() == null) softSkills.setSoftSkillsDetected(new ArrayList<>());
            if (softSkills.getStrengths() == null) softSkills.setStrengths(new ArrayList<>());
            if (softSkills.getWeaknesses() == null) softSkills.setWeaknesses(new ArrayList<>());
            if (softSkills.getSynthesis() == null || softSkills.getSynthesis().isEmpty()) {
                softSkills.setSynthesis("Évaluation des soft skills en cours...");
            }
            if (softSkills.getRecommendation() == null || softSkills.getRecommendation().isEmpty()) {
                softSkills.setRecommendation("CONSIDER");
            }

            log.info("❤️ Résultat SoftSkillsAgent:");
            log.info("   Cultural Alignment: {}", softSkills.getCulturalAlignment());
            log.info("   Soft Skills Detected: {}", softSkills.getSoftSkillsDetected());
            log.info("   Strengths: {}", softSkills.getStrengths());
            log.info("   Weaknesses: {}", softSkills.getWeaknesses());
            log.info("   Recommendation: {}", softSkills.getRecommendation());
            log.info("   Langue: {}", languageUtils.getLanguageLabel(detectedLanguage));

            log.info("✅ Soft skills phase completed - Alignment: {}, Skills detected: {}",
                    softSkills.getCulturalAlignment(),
                    softSkills.getSoftSkillsDetected() != null ?
                            softSkills.getSoftSkillsDetected().size() : 0);

            return softSkills;

        } catch (Exception e) {
            log.error("❌ Soft skills phase failed: {}", e.getMessage());
            return createDefaultSoftSkillsAnalysis();
        }
    }

    private String buildSoftSkillsSystemPrompt(String detectedLanguage) {
        boolean isFrench = "fr".equals(detectedLanguage);

        if (isFrench) {
            return """
                Vous êtes un expert en psychologie comportementale et en évaluation RH.
                Évaluez les soft skills et l'adéquation culturelle.

                RÈGLES:
                1. RÉPONDEZ UNIQUEMENT EN JSON VALIDE.
                2. AUCUN TEXTE SUPPLÉMENTAIRE.
                3. UNIQUEMENT DU JSON.

                FORMAT DE SORTIE:
                {
                  "culturalAlignment": 78.5,
                  "softSkillsDetected": ["Communication", "Teamwork"],
                  "strengths": ["Clear communication"],
                  "weaknesses": ["Limited leadership"],
                  "synthesis": "Évaluation globale...",
                  "recommendation": "INTERVIEW"
                }
                """;
        }

        return """
            You are an expert in behavioral psychology and HR assessment.
            Evaluate soft skills and cultural fit.

            RULES:
            1. RESPOND WITH VALID JSON ONLY.
            2. NO EXTRA TEXT.
            3. ONLY OUTPUT JSON.

            OUTPUT FORMAT:
            {
              "culturalAlignment": 78.5,
              "softSkillsDetected": ["Communication", "Teamwork"],
              "strengths": ["Clear communication"],
              "weaknesses": ["Limited leadership"],
              "synthesis": "Overall assessment...",
              "recommendation": "INTERVIEW"
            }
            """;
    }

    private SoftSkillsAnalysis createDefaultSoftSkillsAnalysis() {
        return SoftSkillsAnalysis.builder()
                .culturalAlignment(50.0)
                .softSkillsDetected(new ArrayList<>())
                .strengths(new ArrayList<>())
                .weaknesses(new ArrayList<>())
                .synthesis("Évaluation des soft skills en cours...")
                .recommendation("CONSIDER")
                .build();
    }
}