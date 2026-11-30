package com.talentai.applicationservice.dto.ml;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MLPrediction {
    private Integer prediction;
    @JsonProperty("probability_no_match") private Double probabilityNoMatch;
    @JsonProperty("probability_match") private Double probabilityMatch;
    @JsonProperty("is_shortlisted") private Boolean shortlisted;
}