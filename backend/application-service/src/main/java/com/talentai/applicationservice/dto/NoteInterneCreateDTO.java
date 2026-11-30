package com.talentai.applicationservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NoteInterneCreateDTO {

    @NotNull(message = "L'identifiant du recruteur est obligatoire")
    private UUID recruteurId;

    @NotBlank(message = "Le contenu de la note ne peut pas etre vide")
    @Size(max = 1000, message = "La note ne peut pas depasser 1000 caracteres")
    private String contenu;
}
