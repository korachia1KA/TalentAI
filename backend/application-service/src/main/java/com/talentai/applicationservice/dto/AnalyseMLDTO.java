package com.talentai.applicationservice.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AnalyseMLDTO {
    private UUID id;
    private String modelName;
    private Integer prediction;
    private Double probabilityMatch;
    private Double probabilityNoMatch;
    private Boolean shortlisted;
    private String shapExplanation;
    private String limeExplanation;
    private LocalDateTime dateExecution;
}
