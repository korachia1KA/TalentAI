package com.talentai.identity.entity;

import com.talentai.identity.entity.enums.TypeConsentement;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ConsentementRGPD {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    private TypeConsentement type;

    private Boolean accorde;

    private String versionPolitique;

    private LocalDateTime dateConsentement;

    private LocalDateTime dateRetrait;

    @ManyToOne
    @JoinColumn(name = "utilisateur_id")
    private Utilisateur utilisateur;
}
