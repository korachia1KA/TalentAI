package com.talentai.identity.dto;

import com.talentai.identity.entity.Adresse;
import com.talentai.identity.entity.enums.NiveauEtude;
import com.talentai.identity.entity.enums.NiveauExperience;
import com.talentai.identity.entity.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {

    @NotBlank(message = "L'adresse email est obligatoire")
    @Email(message = "L'adresse email doit être valide")
    private String email;

    @NotBlank(message = "Le mot de passe est obligatoire")
    @Size(min = 6, message = "Le mot de passe doit contenir au moins 6 caractères")
    private String password;

    @NotBlank(message = "Le nom est obligatoire")
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire")
    private String prenom;

    private String telephone;

    @NotNull(message = "Le rôle est obligatoire")
    private String role;

    // Candidat specific fields
    private String photoProfilUrl;
    private NiveauEtude niveauEtude;
    private NiveauExperience niveauExperience;
    private Boolean disponible;
    private Adresse adresse;

    // Recruteur specific fields
    private String poste;
    private String entrepriseNom;

    // Administrateur specific fields
    private String niveauAcces;

    // GDPR Consent
    private Boolean accepteRGPD;
}
