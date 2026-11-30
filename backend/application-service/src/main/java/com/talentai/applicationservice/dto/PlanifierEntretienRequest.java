package com.talentai.applicationservice.dto;

import com.talentai.applicationservice.entity.TypeEntretien;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PlanifierEntretienRequest {

    @NotNull(message = "L'ID de la candidature est obligatoire")
    private UUID candidatureId;

    @NotNull(message = "La date de l'entretien est obligatoire")
    @Future(message = "La date doit être dans le futur")
    private LocalDateTime dateHeure;

    private Integer dureeMinutes = 30;


    private String lieu;

    private String lienVideo;

    private String type ;
    private String notesRecruteur;
}