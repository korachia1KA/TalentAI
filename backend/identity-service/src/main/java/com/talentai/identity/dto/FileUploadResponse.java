package com.talentai.identity.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FileUploadResponse {
    private UUID id;
    private String nomOriginal;
    private String typeMime;
    private Long tailleOctets;
    private String typeFichier;
    private String dateTeleversement;
    private UUID proprietaireId;
    private String statutSecurite;
    private String url;
}