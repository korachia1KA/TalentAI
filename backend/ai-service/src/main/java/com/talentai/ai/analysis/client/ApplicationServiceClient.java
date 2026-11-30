// src/main/java/com/talentai/ai/analysis/client/ApplicationServiceClient.java
package com.talentai.ai.analysis.client;

import com.talentai.ai.analysis.dto.AnalyseCompleteDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class ApplicationServiceClient {

    private final RestTemplate restTemplate;

    @Value("${services.application-service.url:http://localhost:8083}")
    private String applicationServiceUrl;

    /**
     * Sauvegarde l'analyse complète dans Application Service
     */
    public void sauvegarderAnalyse(UUID candidatureId, AnalyseCompleteDTO analyseComplete) {
        try {
            String url = applicationServiceUrl + "/api/v1/candidatures/" + candidatureId + "/analyse-complete";
            log.info("📤 Sauvegarde de l'analyse: {}", url);

            restTemplate.postForObject(url, analyseComplete, Void.class);
            log.info("✅ Analyse sauvegardée pour candidature: {}", candidatureId);

        } catch (Exception e) {
            log.error("❌ Erreur lors de la sauvegarde: {}", e.getMessage());
            throw new RuntimeException("Erreur sauvegarde analyse: " + e.getMessage(), e);
        }
    }
}