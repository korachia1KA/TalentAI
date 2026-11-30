package com.talentai.identity.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProfileRequest {
    // Champs communs
    private String bio;
    private String website;
    private String localisation;
    private String disponibilite;
    private String competences;
    // Candidat
    private String niveauEtude;
    private String niveauExperience;
    private String titre;
    
    // Recruteur
    private String poste;
    private String entrepriseNom;

    private String nom;
    private String prenom;
    private String telephone;
    private String entrepriseDescription;
    
    // Administrateur
    private String niveauAcces;
    private String departement;
    

}