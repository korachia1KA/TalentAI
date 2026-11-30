package com.talentai.applicationservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "entretiens")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Entretien {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "candidature_id", nullable = false)
    private UUID candidatureId;

    @Column(name = "offre_id", nullable = false)
    private UUID offreId;

    @Column(name = "candidat_id", nullable = false)
    private UUID candidatId;

    @Column(name = "recruteur_id", nullable = false)
    private UUID recruteurId;

    @Column(name = "date_heure", nullable = false)
    private LocalDateTime dateHeure;

    @Builder.Default
    private Integer dureeMinutes = 30;

    // ✅ Utiliser EnumType.STRING au lieu de ORDINAL
    @Enumerated(EnumType.STRING)
    @Column(name = "type_entretien")  // ✅ Renommer la colonne pour éviter conflit avec mot-clé SQL
    @Builder.Default
    private TypeEntretien type = TypeEntretien.VIDEO;

    private String lieu;

    @Column(name = "lien_video")
    private String lienVideo;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private StatutEntretien statut = StatutEntretien.PLANIFIE;

    @Column(name = "notes_recruteur", length = 2000)
    private String notesRecruteur;

    @Column(name = "notes_candidat", length = 2000)
    private String notesCandidat;

    @Column(name = "rappel_envoye")
    @Builder.Default
    private Boolean rappelEnvoye = false;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation;

    @Column(name = "date_modification")
    private LocalDateTime dateModification;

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