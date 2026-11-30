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
public class DashboardDTO {
    private StatutsDTO statuts;
    private List<TendanceDTO> tendances;
    private List<ActiviteDTO> activites;
    private ResumeDTO resume;
    private LocalDateTime dateGeneration;
}