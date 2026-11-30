// src/main/java/com/talentai/notificationservice/entity/Notification.java
package com.talentai.notificationservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "destinataire_id", nullable = false)
    private UUID destinataireId;

    @Column(name = "destinataire_email", nullable = false)
    private String destinataireEmail;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeNotification type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private CanalNotification canal = CanalNotification.EMAIL;

    @Column(nullable = false)
    private String sujet;
    
    @Column(name = "contenu_rendu", columnDefinition = "TEXT", nullable = false)
    private String contenuRendu;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutNotification statut = StatutNotification.EN_ATTENTE;

    @Column(name = "date_creation", nullable = false, updatable = false)
    private LocalDateTime dateCreation;

    @Column(name = "date_envoi")
    private LocalDateTime dateEnvoi;

    @Column(name = "nombre_tentatives")
    @Builder.Default
    private Integer nombreTentatives = 0;

    @Column(name = "derniere_erreur")
    private String derniereErreur;

    // ✅ NOUVEAU : pour les notifications in-app
    @Column(name = "est_lue")
    @Builder.Default
    private Boolean lue = false;

    @PrePersist
    protected void onCreate() {
        this.dateCreation = LocalDateTime.now();
        if (this.statut == null) {
            this.statut = StatutNotification.EN_ATTENTE;
        }
        if (this.nombreTentatives == null) {
            this.nombreTentatives = 0;
        }
        if (this.lue == null) {
            this.lue = false;
        }
    }

    public void marquerEnvoyee() {
        this.statut = StatutNotification.ENVOYEE;
        this.dateEnvoi = LocalDateTime.now();
    }

    public void marquerEchouee(String raison) {
        this.statut = StatutNotification.ECHOUEE;
        this.derniereErreur = raison;
        this.nombreTentatives = this.nombreTentatives + 1;
    }

    public boolean peutEtreRenvoyee() {
        return this.statut == StatutNotification.ECHOUEE && this.nombreTentatives < 3;
    }
}