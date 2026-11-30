package com.talentai.applicationservice.entity;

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
@Table(name = "candidatures", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"candidat_id", "offre_id"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Candidature {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "candidat_id", nullable = false)
    private UUID candidatId;

    @Column(name = "offre_id", nullable = false)
    private UUID offreId;

    @Column(name = "cv_id", nullable = false)
    private UUID cvId;

    @Column(name = "lettre_motivation_id")
    private UUID lettreMotivationId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutCandidature statut = StatutCandidature.EN_ATTENTE;

    @Column(name = "date_soumission", nullable = false, updatable = false)
    private LocalDateTime dateSoumission;

    @Column(name = "date_derniere_modification")
    private LocalDateTime dateDerniereModification;

    @OneToOne(mappedBy = "candidature", cascade = CascadeType.ALL, orphanRemoval = true)
    private RapportAnalyseIA rapportAnalyseIA;

    @OneToMany(mappedBy = "candidature", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<NoteInterne> notesInternes = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        this.dateSoumission = LocalDateTime.now();
        this.dateDerniereModification = LocalDateTime.now();
        if (this.statut == null) {
            this.statut = StatutCandidature.EN_ATTENTE;
        }
    }

    /**
     * Marque la candidature comme officiellement soumise.
     * Appelee juste apres la creation, avant publication de l'evenement.
     */
    public void soumettre() {
        this.dateSoumission = LocalDateTime.now();
        this.statut = StatutCandidature.EN_ATTENTE;
    }

    /**
     * Change le statut en verifiant que la transition est autorisee.
     * Regles metier :
     *  EN_ATTENTE -> ENTRETIEN ou REFUSE
     *  ENTRETIEN  -> ACCEPTE ou REFUSE
     *  ACCEPTE / REFUSE -> etats finaux, aucune transition possible
     */
    public void modifierStatut(StatutCandidature nouveauStatut) {
        if (!this.statut.peutTransitionnerVers(nouveauStatut)) {
            throw new IllegalStateException(
                    "Transition invalide : " + this.statut + " -> " + nouveauStatut);
        }
        this.statut = nouveauStatut;
        this.dateDerniereModification = LocalDateTime.now();
    }

    public void ajouterNote(NoteInterne note) {
        note.setCandidature(this);
        this.notesInternes.add(note);
    }

    public void attacherRapportAnalyseIA(RapportAnalyseIA rapport) {
        rapport.setCandidature(this);
        this.rapportAnalyseIA = rapport;
    }
}
