package com.talentai.identity.client;

import com.talentai.identity.dto.FileUploadResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class FileServiceClient {

    private final RestTemplate restTemplate;

    @Value("${services.file-service.url:http://localhost:8084}")
    private String fileServiceUrl;

    public FileUploadResponse uploadFile(MultipartFile file, String typeFichier, UUID proprietaireId) {
        try {
            String url = fileServiceUrl + "/api/v1/fichiers";
            
            log.info("📤 Upload vers file-service: {}", url);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);
            
            // ❌ PLUS BESOIN DE TOKEN JWT
            // headers.setBearerAuth(token);
            
            // ✅ Garder X-User-Id pour traçabilité
            headers.set("X-User-Id", proprietaireId.toString());
            
            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", new ByteArrayResource(file.getBytes()) {
                @Override
                public String getFilename() {
                    return file.getOriginalFilename();
                }
            });
            body.add("typeFichier", typeFichier);
            body.add("proprietaireId", proprietaireId.toString());
            
            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
            
            var response = restTemplate.postForEntity(url, requestEntity, FileUploadResponse.class);
            
            log.info("✅ Réponse file-service: {}", response.getStatusCode());
            return response.getBody();
            
        } catch (IOException e) {
            log.error("❌ Erreur lors de l'upload", e);
            throw new RuntimeException("Erreur lors de l'upload", e);
        } catch (Exception e) {
            log.error("❌ Erreur lors de l'appel au file-service", e);
            throw e;
        }
    }

    public void deleteFile(UUID fileId) {
        try {
            String url = fileServiceUrl + "/api/v1/fichiers/" + fileId;
            restTemplate.delete(url);
            log.info("🗑️ Fichier supprimé: {}", fileId);
        } catch (Exception e) {
            log.warn("⚠️ Impossible de supprimer le fichier: {}", e.getMessage());
        }
    }
}