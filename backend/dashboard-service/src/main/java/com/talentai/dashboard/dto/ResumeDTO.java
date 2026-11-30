package com.talentai.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResumeDTO {
    private Double tauxConversion;
    private Double tauxAcceptation;
    private Double croissanceMensuelle;
    private Integer joursMoyenRecrutement;
}