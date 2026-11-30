package com.talentai.identity.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntrepriseResponse {
    private UUID id;
    private String nom;
    private String description;
    private String secteurActivite;
    private String siteWeb;
    private String logoUrl;
    private String numeroRegistreCommerce;
    private Boolean verifiee;
    private Long recruteursCount;
}