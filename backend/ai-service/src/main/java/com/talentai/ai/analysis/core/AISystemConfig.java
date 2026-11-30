// src/main/java/com/talentai/ai/analysis/core/AISystemConfig.java
package com.talentai.ai.analysis.core;

import com.talentai.ai.analysis.service.FineTuningService;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.ollama.OllamaChatModel;
import org.springframework.ai.ollama.OllamaEmbeddingModel;
import org.springframework.ai.ollama.api.OllamaApi;
import org.springframework.ai.ollama.api.OllamaOptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Configuration
public class AISystemConfig {

    @Value("${spring.ai.ollama.base-url:http://localhost:11434}")
    private String ollamaBaseUrl;

    @Value("${spring.ai.ollama.chat.options.model:llama3.2:latest}")
    private String chatModelName;

    @Value("${spring.ai.ollama.embedding.model:nomic-embed-text}")
    private String embeddingModelName;

    @Value("${app.agentic.temperature:0.1}")
    private Double temperature;

    @Value("${app.rag.enabled:true}")
    private boolean ragEnabled;

    @Value("${app.mcp.enabled:true}")
    private boolean mcpEnabled;

    @Bean
    public OllamaApi ollamaApi() {
        return new OllamaApi(ollamaBaseUrl);
    }

    @Bean
    @Primary
    public OllamaChatModel ollamaChatModel(OllamaApi ollamaApi, FineTuningService fineTuningService) {
        // ✅ Récupérer le statut du fine-tuning via FineTuningService
        var fineTuningStatus = fineTuningService.getFineTuningStatus();
        boolean modelAvailable = (boolean) fineTuningStatus.getOrDefault("modelAvailable", false);
        boolean modelActive = (boolean) fineTuningStatus.getOrDefault("modelActive", false);
        String fineTunedModelName = fineTuningStatus.getOrDefault("modelName", chatModelName).toString();

        String effectiveModel = modelAvailable && modelActive ?
                fineTunedModelName :
                chatModelName;



        return OllamaChatModel.builder()
                .withOllamaApi(ollamaApi)
                .withDefaultOptions(OllamaOptions.create()
                        .withModel(effectiveModel)
                        .withTemperature(temperature)
                        .withTopP(0.85)
                        .withNumCtx(8192)
                        .withNumPredict(8192)
                )
                .build();
    }

    @Bean
    public ChatClient chatClient(OllamaChatModel chatModel) {
        return ChatClient.create(chatModel);
    }

    @Bean
    @Primary
    public EmbeddingModel embeddingModel(OllamaApi ollamaApi) {
        return OllamaEmbeddingModel.builder()
                .withOllamaApi(ollamaApi)
                .withDefaultOptions(OllamaOptions.create()
                        .withModel(embeddingModelName)
                        .withNumCtx(512))
                .build();
    }

    @Bean
    public AISystemConfigProperties aiSystemProperties() {
        return AISystemConfigProperties.builder()
                .chatModel(chatModelName)
                .embeddingModel(embeddingModelName)
                .temperature(temperature)
                .ragEnabled(ragEnabled)
                .mcpEnabled(mcpEnabled)
                .build();
    }
}