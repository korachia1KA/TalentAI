package com.talentai.applicationservice.client;

import com.talentai.applicationservice.dto.ml.MLAllAnalysisResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.ContentDisposition;
@Service
public class MLServiceClient {

    private final RestTemplate restTemplate;

    public MLServiceClient(@Qualifier("mlRestTemplate") RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public MLAllAnalysisResponse analyzeAll(Resource cv, String jobDescription) {
        // Créer les en-têtes multipart
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        // Construire le corps multipart
        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        // Ajouter le fichier avec les bons en-têtes
        body.add("cv", new HttpEntity<>(cv, createFileHeaders(cv.getFilename())));
        body.add("job_description", jobDescription);

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        return restTemplate.postForObject(
                "/api/v1/screen/all",
                requestEntity,
                MLAllAnalysisResponse.class
        );
    }

    private HttpHeaders createFileHeaders(String filename) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDisposition(ContentDisposition
                .formData()
                .name("cv")
                .filename(filename)
                .build()
        );
        return headers;
    }
}