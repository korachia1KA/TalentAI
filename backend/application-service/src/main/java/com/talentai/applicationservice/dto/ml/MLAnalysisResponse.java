package com.talentai.applicationservice.dto.ml;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)   // ← à ajouter
public class MLAnalysisResponse {

    @JsonProperty("model_used")
    private String modelUsed;

    private MLPrediction prediction;

    private MLExplanation shap;

    private MLExplanation lime;
}