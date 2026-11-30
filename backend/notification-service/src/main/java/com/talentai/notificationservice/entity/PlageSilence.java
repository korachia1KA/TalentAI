package com.talentai.notificationservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "plages_silence")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlageSilence {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "utilisateur_id", nullable = false)
    private UUID utilisateurId;

    @Column(name = "heure_debut", nullable = false)
    private String heureDebut;

    @Column(name = "heure_fin", nullable = false)
    private String heureFin;

    @Column(name = "fuseau_horaire")
    @Builder.Default
    private String fuseauHoraire = "Africa/Casablanca";

    @ElementCollection
    @CollectionTable(name = "plage_silence_jours_actifs",
            joinColumns = @JoinColumn(name = "plage_silence_id"))
    @Builder.Default
    private List<String> joursActifs = new ArrayList<>();

    public Boolean estDansPlageSilence(ZonedDateTime instant) {
        ZonedDateTime instantLocal = instant.withZoneSameInstant(ZoneId.of(fuseauHoraire));

        if (joursActifs != null && !joursActifs.isEmpty()) {
            String jourCourant = instantLocal.getDayOfWeek().toString();
            if (!joursActifs.contains(jourCourant)) {
                return false;
            }
        }

        LocalTime heureCourante = instantLocal.toLocalTime();
        LocalTime debut = LocalTime.parse(heureDebut);
        LocalTime fin = LocalTime.parse(heureFin);

        if (debut.isBefore(fin)) {
            return !heureCourante.isBefore(debut) && heureCourante.isBefore(fin);
        } else {
            return !heureCourante.isBefore(debut) || heureCourante.isBefore(fin);
        }
    }
}