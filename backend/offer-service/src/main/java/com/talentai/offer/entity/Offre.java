package com.talentai.offer.entity;

import com.talentai.offer.entity.enums.*;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "offres")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Offre {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private UUID recruteurId;

    private UUID entrepriseId;

    @Column(nullable = false, length = 200)
    private String titre;

    @Column(length = 5000)
    private String description;

    @Embedded
    private Salaire salaire;

    @CreationTimestamp
    private LocalDateTime dateCreation;

    private LocalDateTime dateExpiration;

    @Enumerated(EnumType.STRING)
    private StatutOffre statut;

    private Boolean urgente = false;

    private Integer nombreVues = 0;

    private Integer nombreCandidatures = 0;

    @Enumerated(EnumType.STRING)
    private NiveauExperience niveauExperience;

    @Enumerated(EnumType.STRING)
    private NiveauEtude niveauEtude;

    @Enumerated(EnumType.STRING)
    private TypeContrat typeContrat;

    @Enumerated(EnumType.STRING)
    private ModeTravail modeTravail;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "secteur_id")
    private SecteurActivite secteur;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ville_id")
    private Ville ville;

    @OneToMany(mappedBy = "offre", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OffreCompetenceRequise> competences = new ArrayList<>();

    @OneToMany(mappedBy = "offre",
            cascade = CascadeType.ALL,
            orphanRemoval = true)
    private List<OffreVersion> versions = new ArrayList<>();

    @OneToMany(mappedBy = "offre", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OffreFavorite> favoris = new ArrayList<>();
}
