// src/main/java/com/talentai/ai/analysis/pipeline/MatchingPhase.java
package com.talentai.ai.analysis.pipeline;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.talentai.ai.analysis.core.AISystemContext;
import com.talentai.ai.analysis.layers.PromptLayer;
import com.talentai.ai.analysis.layers.RAGLayer;
import com.talentai.ai.analysis.layers.MCPLayer;
import com.talentai.ai.analysis.model.MatchAnalysis;
import com.talentai.ai.analysis.utils.JsonUtils;
import com.talentai.ai.analysis.utils.LanguageUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class MatchingPhase {

    private final ChatClient chatClient;
    private final PromptLayer promptLayer;
    private final ObjectMapper objectMapper;
    private final RAGLayer ragLayer;
    private final MCPLayer mcpLayer;
    private final JsonUtils jsonUtils;
    private final LanguageUtils languageUtils;

    public MatchAnalysis execute(AISystemContext context) {
        log.info("📊 Matching phase - Analyzing resume vs job description");

        // ✅ Détecter la langue depuis la description du poste
        String detectedLanguage = languageUtils.detectLanguage(context.getJobDescription());
        log.info("🌐 Langue détectée pour l'analyse: {}", languageUtils.getLanguageLabel(detectedLanguage));

        try {
            // Récupérer le contexte RAG si nécessaire
            if (context.getRagData() == null) {
                ragLayer.retrieveContext(context.getJobDescription(), context);
                log.info("📚 RAG context retrieved");
            }

            // Créer le contexte MCP si nécessaire
            if (context.getMcpData() == null) {
                mcpLayer.getOrCreateContext(context.getJobDescription(), context);
                log.info("📦 MCP context created");
            }

            // Construire le prompt avec la langue détectée
            String systemPrompt = promptLayer.buildSystemPrompt(detectedLanguage);
            String userPrompt = promptLayer.buildUserPrompt(context, detectedLanguage);

            // Appeler le LLM
            String response = chatClient.prompt()
                    .messages(
                            new SystemMessage(systemPrompt),
                            new UserMessage(userPrompt)
                    )
                    .call()
                    .content();

            // Extraire le JSON
            String cleanJson = jsonUtils.extractJson(response);
            log.info("📊 JSON extrait par MatchingAgent: {}", cleanJson);

            if (cleanJson == null || cleanJson.isEmpty() || cleanJson.equals("{}")) {
                log.warn("⚠️ Aucun JSON valide pour le matching, fallback");
                return createDefaultMatchAnalysis();
            }

            // Parser le JSON
            JsonNode rootNode = objectMapper.readTree(cleanJson);
            MatchAnalysis matchAnalysis = parseMatchAnalysis(rootNode);

            // Fallback pour les champs null
            if (matchAnalysis.getScore() == null) matchAnalysis.setScore(0.0);
            if (matchAnalysis.getMatchingSkills() == null) matchAnalysis.setMatchingSkills(new ArrayList<>());
            if (matchAnalysis.getMissingSkills() == null) matchAnalysis.setMissingSkills(new ArrayList<>());
            if (matchAnalysis.getPartialSkills() == null) matchAnalysis.setPartialSkills(new ArrayList<>());
            if (matchAnalysis.getRecommendation() == null) matchAnalysis.setRecommendation("REVIEW");
            if (matchAnalysis.getConfidenceLevel() == null) matchAnalysis.setConfidenceLevel("LOW");
            if (matchAnalysis.getRagInsights() == null) matchAnalysis.setRagInsights(new ArrayList<>());

            // Afficher le résultat
            log.info("📊 Résultat MatchingAgent:");
            log.info("   Score: {}", matchAnalysis.getScore());
            log.info("   Matching Skills: {}", matchAnalysis.getMatchingSkills());
            log.info("   Missing Skills: {}", matchAnalysis.getMissingSkills());
            log.info("   Recommendation: {}", matchAnalysis.getRecommendation());
            log.info("   Langue: {}", languageUtils.getLanguageLabel(detectedLanguage));

            // Enrichir avec MCP
            MCPLayer.MCPResult mcpResult = mcpLayer.execute(context.getMcpData(), context);
            if (mcpResult != null && mcpResult.getParsedData() != null) {
                Map<String, Object> mcpData = mcpResult.getParsedData();
                if (mcpData.containsKey("insights")) {
                    @SuppressWarnings("unchecked")
                    List<String> insights = (List<String>) mcpData.get("insights");
                    matchAnalysis.setMcpInsights(insights);
                }
            }

            log.info("✅ Matching phase completed - Score: {}, Recommendation: {}",
                    matchAnalysis.getScore(),
                    matchAnalysis.getRecommendation());

            return matchAnalysis;

        } catch (Exception e) {
            log.error("❌ Matching phase failed: {}", e.getMessage(), e);
            return createDefaultMatchAnalysis();
        }
    }

    private MatchAnalysis parseMatchAnalysis(JsonNode root) {
        return MatchAnalysis.builder()
                .score(root.has("score") ? root.get("score").asDouble() : 0.0)
                .matchingSkills(extractStringList(root, "matchingSkills"))
                .missingSkills(extractStringList(root, "missingSkills"))
                .partialSkills(extractStringList(root, "partialSkills"))
                .justification(root.has("justification") ? root.get("justification").asText() : "")
                .summary(root.has("summary") ? root.get("summary").asText() : "")
                .recommendation(root.has("recommendation") ? root.get("recommendation").asText() : "REVIEW")
                .confidenceLevel(root.has("confidenceLevel") ? root.get("confidenceLevel").asText() : "LOW")
                .estimatedAccuracy(root.has("estimatedAccuracy") ? root.get("estimatedAccuracy").asDouble() : null)
                .ragInsights(extractRagInsights(root))
                .mcpInsights(root.has("mcpAnalysis") ? Collections.singletonList(root.get("mcpAnalysis").asText()) : null)
                .build();
    }

    private List<String> extractStringList(JsonNode node, String field) {
        List<String> result = new ArrayList<>();
        if (node.has(field) && node.get(field).isArray()) {
            for (JsonNode item : node.get(field)) {
                if (item.isTextual()) {
                    result.add(item.asText());
                } else {
                    result.add(item.toString());
                }
            }
        }
        return result;
    }

    private List<String> extractRagInsights(JsonNode root) {
        List<String> insights = new ArrayList<>();
        if (!root.has("ragInsights")) {
            return insights;
        }
        JsonNode ragNode = root.get("ragInsights");
        if (ragNode.isArray()) {
            for (JsonNode item : ragNode) {
                if (item.isTextual()) {
                    insights.add(item.asText());
                } else {
                    insights.add(item.toString());
                }
            }
        } else if (ragNode.isObject()) {
            ragNode.fields().forEachRemaining(entry -> {
                insights.add(entry.getKey() + ": " + entry.getValue().asText());
            });
        } else if (ragNode.isTextual()) {
            insights.add(ragNode.asText());
        }
        return insights;
    }

    private MatchAnalysis createDefaultMatchAnalysis() {
        return MatchAnalysis.builder()
                .score(0.0)
                .matchingSkills(new ArrayList<>())
                .missingSkills(new ArrayList<>())
                .partialSkills(new ArrayList<>())
                .justification("Analyse en cours...")
                .summary("Analyse non disponible")
                .recommendation("REVIEW")
                .confidenceLevel("LOW")
                .estimatedAccuracy(0.0)
                .ragInsights(new ArrayList<>())
                .build();
    }
}