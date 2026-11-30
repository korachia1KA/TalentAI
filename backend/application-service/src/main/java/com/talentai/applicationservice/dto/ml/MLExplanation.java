package com.talentai.applicationservice.dto.ml;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MLExplanation {
    private List<Object> factors;
    private String explanation;
}
