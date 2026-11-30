package com.talentai.messaging.client;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;
import reactor.util.retry.Retry;

import java.time.Duration;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class FileServiceClient {

    @Qualifier("messagingWebClient")
    private final WebClient webClient;

    @Value("${services.file-service.url:http://localhost:8084}")
    private String fileServiceUrl;

    /**
     * Récupérer l'URL d'une photo depuis son ID
     */
    public String getFileUrl(UUID fileId, String token) {
        if (fileId == null) {
            log.warn("⚠️ fileId est null");
            return null;
        }

        try {
            String url = fileServiceUrl + "/api/v1/fichiers/" + fileId + "/url";
            log.info("📤 Appel à file-service: {}", url);

            String response = webClient.get()
                    .uri(url)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, resp -> {
                        log.error("❌ Erreur file-service: {}", resp.statusCode());
                        return Mono.error(new RuntimeException("Erreur file-service: " + resp.statusCode()));
                    })
                    .bodyToMono(String.class)
                    .timeout(Duration.ofSeconds(5))
                    .retryWhen(Retry.backoff(2, Duration.ofSeconds(1)))
                    .block();

            // ✅ Vérifier que la réponse est une URL valide
            if (response != null && response.startsWith("http")) {
                log.info("✅ URL fichier récupérée: {}", response);
                return response;
            } else {
                log.warn("⚠️ Réponse invalide de file-service: {}", response);
                return null;
            }

        } catch (Exception e) {
            log.error("❌ Erreur lors de l'appel à file-service: {}", e.getMessage());
            return null;
        }
    }
}