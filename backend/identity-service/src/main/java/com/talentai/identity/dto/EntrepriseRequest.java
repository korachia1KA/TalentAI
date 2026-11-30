package com.talentai.identity.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntrepriseRequest {
    
    @NotBlank(message = "Le nom de l'entreprise est obligatoire")
    @Size(max = 255, message = "Le nom ne doit pas dépasser 255 caractères")
    private String nom;
    
    @Size(max = 500, message = "La description ne doit pas dépasser 500 caractères")
    private String description;
    
    @Size(max = 255, message = "Le secteur d'activité ne doit pas dépasser 255 caractères")
    private String secteurActivite;
    
    @Size(max = 255, message = "Le site web ne doit pas dépasser 255 caractères")
    private String siteWeb;
    
    @Size(max = 255, message = "Le numéro de registre de commerce ne doit pas dépasser 255 caractères")
    private String numeroRegistreCommerce;
    
    private String logoUrl;
    
    private Boolean verifiee;
}