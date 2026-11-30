package com.talentai.applicationservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NoteInterneDTO {
    private UUID id;
    private UUID recruteurId;
    private String contenu;
    private LocalDateTime dateCreation;
}
