package com.talentai.applicationservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FiltreEntretienRequest {
    private UUID candidatId;
    private UUID recruteurId;
    private UUID offreId;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String statut;
}