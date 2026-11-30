package com.talentai.identity.dto;

import com.talentai.identity.entity.enums.Role;
import com.talentai.identity.entity.enums.StatutCompte;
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
public class UserDTO {
    private UUID id;
    private String email;
    private String nom;
    private String prenom;
    private String telephone;
    private LocalDateTime dateInscription;
    private LocalDateTime dateDerniereConnexion;
    private StatutCompte statut;
    private Role role;
    private Boolean estActif;
    
    // Profil commun
    private String bio;
    private String website;
    private String localisation;
    private String disponibilite;
    
    // Photos
    private String photoProfilUrl;
    private UUID photoProfilFileId;
    private String photoCouvertureUrl;
    private UUID photoCouvertureFileId;
     private String titre;

    // Candidat
    private String niveauEtude;
    private String niveauExperience;
    private String competences;
    private UUID cvPrincipalId;
    
    // Recruteur
    private String poste;
    private String entrepriseNom;
    private String entrepriseDescription;
    
    // Administrateur
    private String niveauAcces;
    private String departement;
}