package com.talentai.applicationservice.dto;

import com.talentai.applicationservice.entity.StatutEntretien;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChangerStatutEntretienRequest {
    @NotNull(message = "Le statut est obligatoire")
    private StatutEntretien statut;
    private String notes;
}