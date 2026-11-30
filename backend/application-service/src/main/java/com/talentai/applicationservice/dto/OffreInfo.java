// src/main/java/com/talentai/applicationservice/dto/OffreInfo.java
package com.talentai.applicationservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OffreInfo {
    private UUID id;
    private UUID recruteurId;
    private String titre;
    private String entrepriseNom;
    private String description;
}