package com.talentai.messaging.client;

import com.talentai.messaging.dto.UserInfoDTO;
import com.talentai.messaging.interceptor.TokenInterceptor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpClientErrorException;

import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
@Slf4j
public class IdentityServiceClient {

    private final RestTemplate restTemplate;

    @Value("${services.identity-service.url:http://localhost:8081}")
    private String identityServiceUrl;

    /**
     * Récupérer un utilisateur par son ID
     * Utilise l'endpoint INTERNE sans JWT
     */
    public UserInfoDTO getUserInfo(UUID userId) {
        if (userId == null) {
            log.warn("⚠️ userId est null");
            return null;
        }

        try {
            // ✅ Appel à l'endpoint INTERNE (sans JWT)
            String url = identityServiceUrl + "/api/v1/users/internal/" + userId.toString();
            log.info("📤 Appel à identity-service (interne): {}", url);

            // ✅ Pas besoin de token pour l'endpoint interne
            ResponseEntity<UserInfoDTO> response = restTemplate.getForEntity(
                    url,
                    UserInfoDTO.class
            );

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                UserInfoDTO user = response.getBody();
                log.info("✅ Utilisateur récupéré: {} {} - photoFileId: {}",
                        user.getPrenom(), user.getNom(), user.getPhotoProfilFileId());
                return user;
            } else {
                log.warn("⚠️ Réponse non réussie: {}", response.getStatusCode());
                return null;
            }

        } catch (HttpClientErrorException.NotFound e) {
            log.error("❌ Utilisateur non trouvé: {}", userId);
            return null;
        } catch (Exception e) {
            log.error("❌ Erreur lors de l'appel à identity-service: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Récupérer plusieurs utilisateurs par leurs IDs
     */
    public List<UserInfoDTO> getUsersInfo(List<UUID> userIds) {
        if (userIds == null || userIds.isEmpty()) {
            return List.of();
        }

        try {
            // ✅ Appel en batch à l'endpoint interne
            String url = identityServiceUrl + "/api/v1/users/internal/batch";
            log.info("📤 Appel batch à identity-service: {} utilisateurs", userIds.size());

            HttpHeaders headers = new HttpHeaders();
            headers.set("Content-Type", "application/json");

            HttpEntity<List<UUID>> requestEntity = new HttpEntity<>(userIds, headers);

            ResponseEntity<UserInfoDTO[]> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    requestEntity,
                    UserInfoDTO[].class
            );

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List<UserInfoDTO> users = List.of(response.getBody());
                log.info("✅ {} utilisateurs récupérés en batch", users.size());
                return users;
            }

        } catch (Exception e) {
            log.error("❌ Erreur batch identity-service: {}, fallback vers appels individuels", e.getMessage());
            // Fallback: appels individuels
            return userIds.stream()
                    .map(this::getUserInfo)
                    .filter(Objects::nonNull)
                    .collect(Collectors.toList());
        }

        return List.of();
    }

    // ============================================================
    // MÉTHODES AVEC TOKEN (pour rétrocompatibilité)
    // ============================================================

    public UserInfoDTO getUserInfo(UUID userId, String token) {
        // ✅ Maintenant l'endpoint interne ne nécessite pas de token
        return getUserInfo(userId);
    }

    public List<UserInfoDTO> getUsersInfo(List<UUID> userIds, String token) {
        return getUsersInfo(userIds);
    }
}