package com.talentai.applicationservice.mapper;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.talentai.applicationservice.dto.ml.MLAnalysisResponse;
import com.talentai.applicationservice.dto.ml.MLExplanation;
import com.talentai.applicationservice.dto.ml.MLPrediction;
import com.talentai.applicationservice.entity.AnalyseML;
import com.talentai.applicationservice.entity.Candidature;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class AnalyseMLMapper {

    private final ObjectMapper objectMapper;

    public AnalyseML toEntity(
            Candidature candidature,
            String modelName,
            MLAnalysisResponse response
    ) {

        MLPrediction prediction = response.getPrediction();
        if (prediction == null) {
            throw new IllegalArgumentException("La prédiction est manquante dans la réponse ML");
        }

        AnalyseML analyse = AnalyseML.builder()
                .candidature(candidature)
                .modelName(modelName)
                .modelVersion("1.0")
                .prediction(prediction.getPrediction())
                .probabilityNoMatch(prediction.getProbabilityNoMatch())
                .probabilityMatch(prediction.getProbabilityMatch())
                .shortlisted(prediction.getShortlisted())
                .dateExecution(LocalDateTime.now())
                .build();

        analyse.setShapFactors(
                convertFactorsToJson(response.getShap())
        );

        analyse.setShapExplanation(
                extractExplanation(response.getShap())
        );

        analyse.setLimeFactors(
                convertFactorsToJson(response.getLime())
        );

        analyse.setLimeExplanation(
                extractExplanation(response.getLime())
        );

        return analyse;
    }

    private String extractExplanation(MLExplanation explanation) {

        if (explanation == null) {
            return null;
        }

        return explanation.getExplanation();
    }

    private String convertFactorsToJson(
            MLExplanation explanation
    ) {

        if (explanation == null ||
                explanation.getFactors() == null) {
            return null;
        }

        try {
            return objectMapper.writeValueAsString(
                    explanation.getFactors()
            );
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(
                    "Impossible de convertir les facteurs en JSON",
                    e
            );
        }
    }
}