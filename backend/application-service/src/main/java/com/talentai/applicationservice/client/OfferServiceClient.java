package com.talentai.applicationservice.client;

import com.talentai.applicationservice.dto.offer.OffreMLResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.UUID;

@Service
public class OfferServiceClient {

    private final RestClient offerRestClient;

    public OfferServiceClient(@Qualifier("offerRestClient") RestClient offerRestClient) {
        this.offerRestClient = offerRestClient;
    }

    public OffreMLResponse getOffer(UUID offreId) {

        return offerRestClient
                .get()
                .uri("/api/v1/offer/offres/{id}", offreId)
                .retrieve()
                .body(OffreMLResponse.class);
    }
}