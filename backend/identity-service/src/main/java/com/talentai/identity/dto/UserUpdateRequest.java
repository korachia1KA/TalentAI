// UserUpdateRequest.java
package com.talentai.identity.dto;

import com.talentai.identity.entity.enums.Role;
import com.talentai.identity.entity.enums.StatutCompte;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserUpdateRequest {
    @Email(message = "L'email doit être valide")
    private String email;
    
    @Size(min = 6, message = "Le mot de passe doit contenir au moins 6 caractères")
    private String password;
    
    private String nom;
    private String prenom;
    private String telephone;
    private StatutCompte statut;
    private Boolean estActif;
    private Role role;
    
    // Candidat specific
    private String photoProfilUrl;
    
    // Recruteur specific
    private String poste;
    private String entrepriseNom;
}