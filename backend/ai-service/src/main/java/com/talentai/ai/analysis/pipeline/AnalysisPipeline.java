package com.talentai.ai.analysis.pipeline;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.talentai.ai.analysis.core.AISystemContext;
import com.talentai.ai.analysis.core.AISystemResponse;
import com.talentai.ai.analysis.layers.RAGLayer;
import com.talentai.ai.analysis.layers.MCPLayer;
import com.talentai.ai.analysis.layers.PromptLayer;
import com.talentai.ai.analysis.service.FineTuningService;
import com.talentai.ai.analysis.model.InterviewGuide;
import com.talentai.ai.analysis.model.MatchAnalysis;
import com.talentai.ai.analysis.model.ParsedResume;
import com.talentai.ai.analysis.model.SoftSkillsAnalysis;
import com.talentai.ai.analysis.utils.LanguageUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.UUID;


@Component
@RequiredArgsConstructor
@Slf4j
public class AnalysisPipeline {

    private final ChatClient chatClient;
    private final PromptLayer promptLayer;
    private final RAGLayer ragLayer;
    private final MCPLayer mcpLayer;
    private final FineTuningService fineTuningService;
    private final ObjectMapper objectMapper;
    private final LanguageUtils languageUtils;  // ✅ AJOUTER

    private final ExtractionPhase extractionPhase;
    private final MatchingPhase matchingPhase;
    private final SoftSkillsPhase softSkillsPhase;
    private final InterviewPhase interviewPhase;

    public AISystemResponse execute(AISystemContext context) {
        Instant start = Instant.now();
        String sessionId = UUID.randomUUID().toString();
        context.setSessionId(sessionId);
        context.setTimestamp(LocalDateTime.now());
        context.setStatus("PROCESSING");

        // ✅ Détecter et stocker la langue dans le contexte
        String detectedLanguage = languageUtils.detectLanguage(context.getJobDescription());
        context.addMetadata("detectedLanguage", detectedLanguage);
        log.info("🌐 Langue détectée pour le pipeline: {}", languageUtils.getLanguageLabel(detectedLanguage));

        log.info("🚀 Starting unified AI analysis pipeline - Session: {}", sessionId);


        log.info("🚀 Starting unified AI analysis pipeline - Session: {}", sessionId);
        log.info("📋 Job: {}, Candidate: {}, RAG: {}, MCP: {}",
                context.getJobTitle(),
                context.getCandidatId(),
                context.getRagData() != null,
                context.getMcpData() != null);

        try {
            // ============================================================
            // PHASE 1: EXTRACTION & PARSING
            // ============================================================
            log.info("📝 Phase 1: Extraction & Parsing");
            ParsedResume parsedResume = extractionPhase.execute(context);
            context.setParsedResume(parsedResume);

            // ============================================================
            // PHASE 2: MATCHING ANALYSIS
            // ============================================================
            log.info("📊 Phase 2: Matching Analysis");
            MatchAnalysis matchAnalysis = matchingPhase.execute(context);
            context.setMatchAnalysis(matchAnalysis);

            // ============================================================
            // PHASE 3: SOFT SKILLS EVALUATION
            // ============================================================
            log.info("❤️ Phase 3: Soft Skills Evaluation");
            SoftSkillsAnalysis softSkills = softSkillsPhase.execute(context);
            context.setSoftSkillsAnalysis(softSkills);

            // ============================================================
            // PHASE 4: INTERVIEW GUIDE GENERATION
            // ============================================================
            log.info("📋 Phase 4: Interview Guide Generation");
            InterviewGuide interviewGuide = interviewPhase.execute(context);
            context.setInterviewGuide(interviewGuide);

            // ============================================================
            // CONSTRUCTION DE LA RÉPONSE
            // ============================================================
            long processingTime = Instant.now().toEpochMilli() - start.toEpochMilli();
            context.setProcessingTimeMs(processingTime);
            context.setStatus("COMPLETED");

            // ✅ Récupérer le statut du fine-tuning via FineTuningService
            var fineTuningStatus = fineTuningService.getFineTuningStatus();
            boolean isFineTuningActive = (boolean) fineTuningStatus.getOrDefault("modelActive", false);
            String modelName = fineTuningStatus.getOrDefault("modelName", "llama3.2:latest").toString();

            double overallScore = calculateOverallScore(matchAnalysis, softSkills);
            String recommendation = determineRecommendation(overallScore, matchAnalysis);
            String summary = buildSummary(matchAnalysis, softSkills);

            log.info("✅ Pipeline completed in {} ms - Score: {}, Recommendation: {}",
                    processingTime, overallScore, recommendation);

            return AISystemResponse.builder()
                    .sessionId(sessionId)
                    .analysisId(UUID.randomUUID().toString())
                    .parsedResume(parsedResume)
                    .matchAnalysis(matchAnalysis)
                    .softSkills(softSkills)
                    .interviewGuide(interviewGuide)
                    .summary(summary)
                    .recommendation(recommendation)
                    .overallScore(overallScore)
                    .processingTimeMs(processingTime)
                    .modelUsed(isFineTuningActive ? modelName : "llama3.2:latest")
                    .ragUsed(context.getRagData() != null && context.getRagData().getRetrievedDocuments() != null &&
                            !context.getRagData().getRetrievedDocuments().isEmpty())
                    .mcpUsed(context.getMcpData() != null)
                    .fineTuningUsed(isFineTuningActive)
                    .ragSources(context.getRagData() != null ?
                            context.getRagData().getRetrievedDocuments() : null)
                    .mcpSessionId(context.getMcpData() != null ?
                            context.getMcpData().getSessionId() : null)
                    .build();

        } catch (Exception e) {
            log.error("❌ Pipeline failed: {}", e.getMessage(), e);
            context.setStatus("ERROR");
            return AISystemResponse.error(sessionId, e.getMessage());
        }
    }

    /**
     * Fallback pour l'extraction du CV avec parsing JSON
     */
    private ParsedResume parseResumeWithFallback(String response) {
        try {
            String cleanJson = extractJsonFromResponse(response);
            return objectMapper.readValue(cleanJson, ParsedResume.class);
        } catch (Exception e) {
            log.warn("⚠️ Parsing fallback: {}", e.getMessage());
            return createEmptyParsedResume();
        }
    }

    private ParsedResume createEmptyParsedResume() {
        return ParsedResume.builder()
                .name("")
                .contact(new ParsedResume.Contact("", "", ""))
                .skills(java.util.List.of())
                .experience(java.util.List.of())
                .education(java.util.List.of())
                .certifications(java.util.List.of())
                .languages(java.util.List.of())
                .projects(java.util.List.of())
                .build();
    }

    private String extractJsonFromResponse(String response) {
        int start = response.indexOf('{');
        int end = response.lastIndexOf('}');
        if (start >= 0 && end > start) {
            return response.substring(start, end + 1);
        }
        return "{}";
    }

    /**
     * Calcule le score global
     */
    private double calculateOverallScore(MatchAnalysis match, SoftSkillsAnalysis softSkills) {
        double technicalScore = match != null && match.getScore() != null ? match.getScore() : 0.0;
        double culturalScore = softSkills != null && softSkills.getCulturalAlignment() != null ?
                softSkills.getCulturalAlignment() : 50.0;
        return (technicalScore * 0.7) + (culturalScore * 0.3);
    }

    /**
     * Détermine la recommandation finale
     */
    private String determineRecommendation(double score, MatchAnalysis match) {
        String technicalRec = match != null && match.getRecommendation() != null ?
                match.getRecommendation() : "REVIEW";

        if (score >= 80 && "INTERVIEW".equals(technicalRec)) {
            return "STRONG_INTERVIEW";
        } else if (score >= 70) {
            return "INTERVIEW";
        } else if (score >= 50) {
            return "CONSIDER";
        } else if (score >= 30) {
            return "REVIEW";
        } else {
            return "REJECT";
        }
    }

    /**
     * Construit le résumé
     */
    private String buildSummary(MatchAnalysis match, SoftSkillsAnalysis softSkills) {
        StringBuilder sb = new StringBuilder();

        if (match != null && match.getSummary() != null) {
            sb.append(match.getSummary());
        } else {
            sb.append("Analysis completed. ");
        }

        if (softSkills != null && softSkills.getSynthesis() != null) {
            sb.append(" ").append(softSkills.getSynthesis());
        }

        return sb.toString();
    }
}