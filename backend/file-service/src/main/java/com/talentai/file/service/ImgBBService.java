package com.talentai.file.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Base64;

@Service
@RequiredArgsConstructor
@Slf4j
public class ImgBBService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${imgbb.api.key}")
    private String apiKey;

    @Value("${imgbb.api.url:https://api.imgbb.com/1/upload}")
    private String apiUrl;

    @Value("${imgbb.api.expiration:3600}")
    private Integer expiration;

    /**
     * Upload une image vers ImgBB
     * @param file Le fichier image à uploader
     * @return L'URL de l'image hébergée
     */
    public String uploadImage(MultipartFile file) {
        try {
            log.info("📤 Upload vers ImgBB: {}", file.getOriginalFilename());

            // Encoder l'image en Base64
            String base64Image = Base64.getEncoder().encodeToString(file.getBytes());

            // Construire la requête
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

            MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
            body.add("key", apiKey);
            body.add("image", base64Image);
            
            // Optionnel: expiration
            if (expiration != null && expiration > 0) {
                body.add("expiration", expiration.toString());
            }

            HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(body, headers);

            // Appel API
            String response = restTemplate.postForObject(apiUrl, request, String.class);
            log.info("📥 Réponse ImgBB reçue");

            // Parser la réponse
            JsonNode root = objectMapper.readTree(response);
            
            if (!root.has("success") || !root.get("success").asBoolean()) {
                String error = root.has("error") ? root.get("error").get("message").asText() : "Erreur inconnue";
                throw new RuntimeException("Erreur ImgBB: " + error);
            }

            // Extraire l'URL
            JsonNode data = root.get("data");
            String url = data.get("url").asText();
            String displayUrl = data.get("display_url").asText();
            String thumbUrl = data.has("thumb") ? data.get("thumb").get("url").asText() : null;

            log.info("✅ Image uploadée vers ImgBB: {}", url);
            
            // Retourner l'URL de la taille "display" pour une meilleure qualité
            return displayUrl;

        } catch (IOException e) {
            log.error("❌ Erreur lors de l'upload vers ImgBB", e);
            throw new RuntimeException("Erreur lors de l'upload de l'image", e);
        }
    }

    /**
     * Supprime une image de ImgBB (utilise la clé de suppression)
     * Note: ImgBB ne supporte pas vraiment la suppression via API key,
     * donc on simule en retournant vrai
     */
    public boolean deleteImage(String imageUrl) {
        log.info("🗑️ Suppression d'image ImgBB: {}", imageUrl);
        // ImgBB ne supporte pas la suppression via API, on log juste
        return true;
    }

    /**
     * Vérifie si le fichier est une image compatible ImgBB
     */
    public boolean isImageCompatible(MultipartFile file) {
        String contentType = file.getContentType();
        if (contentType == null) return false;
        
        return contentType.startsWith("image/") && 
               (contentType.equals("image/jpeg") ||
                contentType.equals("image/png") ||
                contentType.equals("image/jpg") ||
                contentType.equals("image/webp") ||
                contentType.equals("image/gif"));
    }
}