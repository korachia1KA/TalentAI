package com.talentai.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TendanceDTO {
    private String mois;  // ✅ Utiliser "mois" au lieu de "label"
    private Long nbCandidatures;
    private Long nbOffres;
    private Long nbRecrutements;
}