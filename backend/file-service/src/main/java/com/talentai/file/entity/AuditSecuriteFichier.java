package com.talentai.file.entity;

import com.talentai.file.enums.StatutSecurite;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "audit_securite_fichier")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AuditSecuriteFichier {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private LocalDateTime dateVerification;

    @Enumerated(EnumType.STRING)
    private StatutSecurite statut;

    @Column(length = 64)
    private String checksumSHA256;

    private String empreinteAntivirus;

    @OneToOne
    @JoinColumn(name = "fichier_id", nullable = false)
    private Fichier fichier;
}