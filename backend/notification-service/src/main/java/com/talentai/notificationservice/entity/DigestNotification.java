package com.talentai.notificationservice.entity;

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
@Table(name = "digests_notification")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DigestNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "utilisateur_id", nullable = false)
    private UUID utilisateurId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeNotification type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private FrequenceDigest frequence = FrequenceDigest.QUOTIDIENNE;

    @Column(name = "prochaine_date_envoi", nullable = false)
    private LocalDateTime prochaineDateEnvoi;

    @ElementCollection
    @CollectionTable(name = "digest_notifications_agregees",
            joinColumns = @JoinColumn(name = "digest_id"))
    @Column(name = "notification_id")
    @Builder.Default
    private List<UUID> notificationsAgregees = new ArrayList<>();

    public void ajouterNotification(Notification notification) {
        this.notificationsAgregees.add(notification.getId());
    }

    /**
     * Genere un resume textuel simple des notifications en attente.
     * Dans une version avancee, on regrouperait par type avec un vrai template HTML.
     */
    public String genererContenuAgrege() {
        int nombre = notificationsAgregees.size();
        if (nombre == 0) {
            return "Aucune nouvelle notification.";
        }
        return "Vous avez " + nombre + " nouvelle(s) notification(s) en attente. "
                + "Consultez votre espace pour plus de details.";
    }

    public void reinitialiser(LocalDateTime prochaineDate) {
        this.notificationsAgregees.clear();
        this.prochaineDateEnvoi = prochaineDate;
    }
}
