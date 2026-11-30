package com.talentai.file.entity;

import com.talentai.file.enums.TypeFichier;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "fichiers")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Fichier {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String nomOriginal;

    @Column(nullable = false, unique = true)
    private String nomStockage;

    private Long tailleOctets;
    private String typeMime;
    
    // ✅ CORRECTION : Ajouter @Builder.Default
    @Builder.Default
    @Column(name = "est_principal")
    private Boolean estPrincipal = false;

    // ✅ CORRECTION : Ajouter @Builder.Default
    @Builder.Default
    @Column(name = "est_par_defaut")
    private Boolean estParDefaut = false;
    
    @Enumerated(EnumType.STRING)
    private TypeFichier typeFichier;

    private LocalDateTime dateTeleversement;
    private UUID proprietaireId;

    @Column(length = 1024)
    private String url;

    @OneToOne(mappedBy = "fichier", cascade = CascadeType.ALL, orphanRemoval = true)
    private AuditSecuriteFichier audit;

    public void stocker() {
        this.dateTeleversement = LocalDateTime.now();
    }

    public String genererUrlAcces() {
        return "/api/v1/fichiers/" + this.id;
    }

    public String getFullUrl(String baseUrl) {
        return baseUrl + "/api/v1/fichiers/" + this.id;
    }

    public String getFileUrl() {
        return this.url;
    }
}