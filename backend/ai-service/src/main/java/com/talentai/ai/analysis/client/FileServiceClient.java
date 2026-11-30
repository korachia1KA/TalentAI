// src/main/java/com/talentai/ai/client/FileServiceClient.java
package com.talentai.ai.analysis.client;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.tika.Tika;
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

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class FileServiceClient {

    private final RestTemplate restTemplate;
    private final Tika tika = new Tika();

    @Value("${services.file-service.url:http://localhost:8084}")
    private String fileServiceUrl;

    /**
     * Extrait le texte d'un fichier depuis son URL
     */
    public String extractTextFromUrl(String fileUrl) {
        try {
            log.info("📄 Downloading file from URL: {}", fileUrl);

            byte[] fileBytes = restTemplate.getForObject(fileUrl, byte[].class);

            if (fileBytes == null || fileBytes.length == 0) {
                throw new RuntimeException("Empty file downloaded from URL");
            }

            log.info("📥 File downloaded: {} bytes", fileBytes.length);

            String text = tika.parseToString(new ByteArrayInputStream(fileBytes));

            log.info("📄 Text extracted: {} characters", text.length());
            return text;

        } catch (Exception e) {
            log.error("❌ Failed to extract text from URL {}: {}", fileUrl, e.getMessage());
            throw new RuntimeException("Failed to extract text from URL: " + e.getMessage(), e);
        }
    }

    /**
     * Extrait le texte depuis un ID de fichier (appel au File Service)
     */
    public String extractTextFromFileId(UUID fileId) {
        String url = fileServiceUrl + "/api/v1/fichiers/" + fileId + "/text";
        try {
            log.info("📄 Extracting text from file ID: {}", fileId);
            Map<String, String> response = restTemplate.getForObject(url, Map.class);
            String text = response != null ? response.get("text") : "";
            log.info("📄 Text extracted: {} characters", text.length());
            return text;
        } catch (Exception e) {
            log.error("❌ Failed to extract text from file ID {}: {}", fileId, e.getMessage());
            throw new RuntimeException("Failed to extract text from file: " + e.getMessage(), e);
        }
    }

    /**
     * Upload un fichier vers le File Service avec type personnalisé
     * @param file Le fichier à uploader
     * @param proprietaireId L'ID du propriétaire
     * @param typeFichier Le type de fichier (ex: "DATA_SET", "DOCUMENT", etc.)
     */
    public Map<String, Object> uploadFile(MultipartFile file, UUID proprietaireId, String typeFichier) {
        try {
            String url = fileServiceUrl + "/api/v1/fichiers";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();

            // ✅ Ajouter le fichier
            body.add("file", new ByteArrayResource(file.getBytes()) {
                @Override
                public String getFilename() {
                    return file.getOriginalFilename();
                }
            });

            // ✅ Ajouter le proprietaireId (OBLIGATOIRE)
            body.add("proprietaireId", proprietaireId.toString());

            // ✅ Ajouter typeFichier (passé en paramètre)
            body.add("typeFichier", typeFichier);

            // ✅ Ajouter le nom original
            if (file.getOriginalFilename() != null) {
                body.add("nomOriginal", file.getOriginalFilename());
            }

            // ✅ Ajouter estPrincipal et estParDefaut
            body.add("estPrincipal", "false");
            body.add("estParDefaut", "false");

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            Map<String, Object> response = restTemplate.postForObject(url, requestEntity, Map.class);
            log.info("✅ File uploaded successfully with type {}, ID: {}", typeFichier, response != null ? response.get("id") : "unknown");
            return response;

        } catch (IOException e) {
            log.error("❌ Failed to upload file: {}", e.getMessage());
            throw new RuntimeException("Failed to upload file: " + e.getMessage(), e);
        }
    }
}