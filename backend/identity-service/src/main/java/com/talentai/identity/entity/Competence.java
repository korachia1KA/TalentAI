package com.talentai.identity.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "competences")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Competence {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 100)
    private String nom;

    @Column(length = 50)
    private String categorie;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "est_competence_technique")
    @Builder.Default
    private Boolean estCompetenceTechnique = true;

    @Column(name = "validee")
    @Builder.Default
    private Boolean validee = true;

    @Column(name = "est_actif")
    @Builder.Default
    private Boolean estActif = true;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation;

    // ✅ Relation ManyToMany avec Utilisateur


    @PrePersist
    protected void onCreate() {
        dateCreation = LocalDateTime.now();
    }
}