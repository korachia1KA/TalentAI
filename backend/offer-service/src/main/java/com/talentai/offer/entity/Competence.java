package com.talentai.offer.entity;

import com.talentai.offer.entity.enums.CategorieCompetence;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Competence {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true) // ✅ Garder UNIQUE pour les compétences globales
    private String nom;

    @Enumerated(EnumType.STRING)
    private CategorieCompetence categorie;

    @Column(length = 500)
    private String description;

    private Boolean estCompetenceTechnique;
    
    private Boolean validee;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation;

    @Column(name = "date_modification")
    private LocalDateTime dateModification;

    // ✅ Relation ManyToMany avec Utilisateur
    // On stocke l'ID de l'utilisateur dans une table de liaison
    @ElementCollection
    @CollectionTable(
        name = "utilisateur_competences",
        joinColumns = @JoinColumn(name = "competence_id")
    )
    @Column(name = "utilisateur_id")
    private List<UUID> utilisateurIds = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        dateCreation = LocalDateTime.now();
        dateModification = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        dateModification = LocalDateTime.now();
    }
}