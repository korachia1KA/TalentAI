package com.talentai.notificationservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "preferences_notification", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"utilisateur_id", "type"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PreferenceNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "utilisateur_id", nullable = false)
    private UUID utilisateurId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeNotification type;

    @Column(name = "canal_email_actif")
    @Builder.Default
    private Boolean canalEmailActif = true;


    @Column(name = "canal_in_app_actif")
    @Builder.Default
    private Boolean canalInAppActif = true;

    public Boolean estCanalAutorise(CanalNotification canal) {
        return switch (canal) {
            case EMAIL -> canalEmailActif;
            case IN_APP -> canalInAppActif;
        };
    }
}
