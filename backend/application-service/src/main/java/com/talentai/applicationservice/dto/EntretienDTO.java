package com.talentai.applicationservice.dto;

import com.talentai.applicationservice.entity.StatutEntretien;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntretienDTO {
    private UUID id;
    private UUID candidatureId;
    private UUID offreId;
    private UUID candidatId;
    private UUID recruteurId;
    private LocalDateTime dateHeure;
    private Integer dureeMinutes;
    private String type;  // ✅ String (VIDEO, PHYSIQUE, PHONE)
    private String lieu;
    private String lienVideo;
    private StatutEntretien statut;
    private String notesRecruteur;
    private String notesCandidat;
    private Boolean rappelEnvoye;
    private LocalDateTime dateCreation;
    private LocalDateTime dateModification;
}