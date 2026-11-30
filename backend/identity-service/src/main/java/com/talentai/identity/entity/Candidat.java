package com.talentai.identity.entity;

import com.talentai.identity.entity.enums.NiveauEtude;
import com.talentai.identity.entity.enums.NiveauExperience;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "candidats")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@PrimaryKeyJoinColumn(name = "id")
public class Candidat extends Utilisateur {

    // Champs spécifiques Candidat
    private String photoProfilUrl; // Déjà dans Utilisateur, mais redéfini pour JPA

    private UUID cvPrincipalId;
    private UUID lettreMotivationDefautId;

    @Enumerated(EnumType.STRING)
    private NiveauEtude niveauEtude;

    @Enumerated(EnumType.STRING)
    private NiveauExperience niveauExperience;

    @Embedded
    private Adresse adresse;

    private Boolean disponible;

    // Compétences sous forme de texte ou JSON
    @Column(length = 2000)
    private String competences;
    @Column(length = 2000)
    private String titre;
}