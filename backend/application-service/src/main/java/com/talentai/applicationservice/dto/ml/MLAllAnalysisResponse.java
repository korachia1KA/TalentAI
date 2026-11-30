package com.talentai.applicationservice.dto.ml;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)   // ← à ajouter
public class MLAllAnalysisResponse {

    private Boolean success;

    @JsonProperty("models_count")
    private Integer modelsCount;

    private List<String> models;

    private Map<String, MLAnalysisResponse> results;
}