package com.talentai.ai.analysis.layers;

import com.talentai.ai.analysis.core.AISystemContext;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class MCPLayer {

    private final ChatClient chatClient;

    private final Map<String, MCPData> activeSessions = new HashMap<>();

    /**
     * Crée ou récupère un contexte MCP
     */
    public MCPData getOrCreateContext(String query, AISystemContext context) {
        // Vérifier si un contexte MCP existe déjà
        if (context.getMcpData() != null) {
            log.info("📦 MCP Layer: Using existing session: {}", context.getMcpData().getSessionId());
            return context.getMcpData();
        }

        String sessionId = UUID.randomUUID().toString();
        log.info("📦 MCP Layer: Creating new session: {}", sessionId);

        MCPData mcpData = MCPData.builder()
                .sessionId(sessionId)
                .query(query)
                .context(context.getJobDescription() + "\n\n" +
                        (context.getResumeText() != null ?
                                context.getResumeText().substring(0, Math.min(500, context.getResumeText().length())) :
                                ""))
                .timestamp(System.currentTimeMillis())
                .build();

        activeSessions.put(sessionId, mcpData);
        context.setMcpData(mcpData);

        return mcpData;
    }

    /**
     * Exécute une analyse avec MCP
     */
    public MCPResult execute(MCPData mcpData, AISystemContext context) {
        log.info("🚀 MCP Layer: Executing for session: {}", mcpData.getSessionId());

        try {
            // 1. Enrichir avec RAG si disponible
            String ragContext = "";
            if (context.getRagData() != null && context.getRagData().getFormattedContext() != null) {
                ragContext = context.getRagData().getFormattedContext();
                log.info("📚 MCP Layer: Enriched with RAG context");
            }

            // 2. Construire le prompt MCP
            String prompt = buildMCPPrompt(mcpData, ragContext);

            // 3. Appeler le modèle
            String response = chatClient.prompt()
                    .messages(
                            new SystemMessage(buildMCPSystemPrompt()),
                            new UserMessage(prompt)
                    )
                    .call()
                    .content();

            // 4. Analyser la réponse
            MCPResult result = MCPResult.builder()
                    .sessionId(mcpData.getSessionId())
                    .response(response)
                    .parsedData(parseMCPResponse(response))
                    .timestamp(System.currentTimeMillis())
                    .build();

            mcpData.setResult(result);
            activeSessions.put(mcpData.getSessionId(), mcpData);

            log.info("✅ MCP Layer: Execution completed");
            return result;

        } catch (Exception e) {
            log.error("❌ MCP Layer failed: {}", e.getMessage());
            return MCPResult.builder()
                    .sessionId(mcpData.getSessionId())
                    .error(e.getMessage())
                    .build();
        }
    }

    /**
     * Prompt système MCP
     */
    private String buildMCPSystemPrompt() {
        return """
            You are operating within the Model Context Protocol (MCP) framework.
            Your role is to analyze job applications using the provided context.

            MCP PRINCIPLES:
            1. Use the provided context to inform your analysis
            2. Be structured and methodical
            3. Provide actionable insights
            4. Maintain consistency across analyses

            RESPONSE FORMAT:
            {
              "analysis": "Detailed analysis...",
              "insights": ["Insight1", "Insight2"],
              "confidence": "HIGH|MEDIUM|LOW",
              "recommendations": ["Rec1", "Rec2"]
            }
            """;
    }

    /**
     * Construit le prompt MCP
     */
    private String buildMCPPrompt(MCPData mcpData, String ragContext) {
        return """
            === MODEL CONTEXT PROTOCOL (MCP) EXECUTION ===

            SESSION ID: %s
            QUERY: %s
            CONTEXT: %s

            %s

            Please analyze using MCP principles and provide a structured response.
            """.formatted(
                mcpData.getSessionId(),
                mcpData.getQuery(),
                mcpData.getContext() != null ?
                        mcpData.getContext().substring(0, Math.min(300, mcpData.getContext().length())) :
                        "No context provided",
                ragContext != null && !ragContext.isEmpty() ?
                        "RAG CONTEXT:\n" + ragContext :
                        "No RAG context available"
        );
    }

    /**
     * Parse la réponse MCP
     */
    @SuppressWarnings("unchecked")
    private Map<String, Object> parseMCPResponse(String response) {
        Map<String, Object> result = new HashMap<>();
        try {
            // Tentative de parsing JSON
            if (response.contains("{")) {
                int start = response.indexOf("{");
                int end = response.lastIndexOf("}");
                if (start >= 0 && end > start) {
                    String json = response.substring(start, end + 1);
                    // Utiliser Jackson pour parser
                    // (simplifié ici pour l'exemple)
                    result.put("raw", json);
                }
            }
        } catch (Exception e) {
            result.put("raw", response);
        }
        return result;
    }

    /**
     * Ferme une session MCP
     */
    public void closeSession(String sessionId) {
        activeSessions.remove(sessionId);
        log.info("🗑️ MCP session closed: {}", sessionId);
    }

    @Data
    @Builder
    public static class MCPData {
        private String sessionId;
        private String query;
        private String context;
        private MCPResult result;
        private long timestamp;
        private Map<String, Object> metadata;
    }

    @Data
    @Builder
    public static class MCPResult {
        private String sessionId;
        private String response;
        private Map<String, Object> parsedData;
        private String error;
        private long timestamp;
    }
}