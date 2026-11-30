// src/main/java/com/talentai/applicationservice/service/impl/OffreClientImpl.java
package com.talentai.applicationservice.service.impl;

import com.talentai.applicationservice.dto.OffreInfo;
import com.talentai.applicationservice.service.OffreClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class OffreClientImpl implements OffreClient {

    private final WebClient.Builder webClientBuilder;

    // ✅ URL du Gateway
    private static final String OFFER_SERVICE_URL = "http://localhost:8080/api/v1/offer/offres";

    @Override
    public boolean offreExiste(UUID offreId) {
        // Non utilisé dans notre cas
        return true;
    }

    @Override
    public boolean estProprietaire(UUID offreId, UUID recruteurId, String token) {
        OffreInfo offre = getOffreById(offreId, token);
        if (offre == null) {
            return false;
        }
        return offre.getRecruteurId() != null && offre.getRecruteurId().equals(recruteurId);
    }

    @Override
    public OffreInfo getOffreById(UUID offreId, String token) {
        try {
            log.info("🔍 Appel à Offer Service pour l'offre: {}", offreId);

            WebClient.Builder builder = webClientBuilder.clone();

            // ✅ Ajouter le token si disponible
            if (token != null && !token.isEmpty()) {
                builder.defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + token);
                log.info("🔑 Token ajouté à la requête inter-service");
            } else {
                log.warn("⚠️ Aucun token disponible pour l'appel inter-service");
            }

            OffreInfo offre = builder.build()
                    .get()
                    .uri(OFFER_SERVICE_URL + "/{id}", offreId)
                    .retrieve()
                    .bodyToMono(OffreInfo.class)
                    .block();

            log.info("✅ Offre récupérée: {}", offre != null ? offre.getTitre() : "null");
            return offre;
        } catch (Exception e) {
            log.error("❌ Impossible de récupérer l'offre {} : {}", offreId, e.getMessage());
            return null;
        }
    }
}