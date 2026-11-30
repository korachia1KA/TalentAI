package com.talentai.identity.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "entreprise")
public class Entreprise {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "nom", nullable = false, columnDefinition = "TEXT")
    private String nom;

    @Column(name = "secteur_activite", columnDefinition = "TEXT")
    private String secteurActivite;

    @Column(name = "site_web", columnDefinition = "TEXT")
    private String siteWeb;

    @Column(name = "logo_url", columnDefinition = "TEXT")
    private String logoUrl;

    @Column(name = "logo_file_id")
    private UUID logoFileId;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "numero_registre_commerce", columnDefinition = "TEXT")
    private String numeroRegistreCommerce;

    @Column(name = "verifiee")
    private Boolean verifiee;

    @OneToMany(mappedBy = "entreprise", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Recruteur> recruteurs = new ArrayList<>();
}