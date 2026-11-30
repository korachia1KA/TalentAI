package com.talentai.identity.entity;

import com.talentai.identity.entity.enums.Role;
import com.talentai.identity.entity.enums.StatutCompte;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "utilisateurs")
@Inheritance(strategy = InheritanceType.JOINED)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public abstract class Utilisateur implements UserDetails {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String motDePasseHash;

    private String nom;
    private String prenom;
    private String telephone;
    private LocalDateTime dateInscription;
    private LocalDateTime dateDerniereConnexion;

    @Enumerated(EnumType.STRING)
    private StatutCompte statut;

    @Enumerated(EnumType.STRING)
    private Role role;

    private Boolean estActif = true;

    // ============ CHAMPS DE PROFIL COMMUNS ============
    
    @Column(length = 500)
    private String bio;

    private String website;
    private String localisation;
    private String disponibilite;

    // ============ PHOTOS ============
    
    @Column(name = "photo_profil_url")
    private String photoProfilUrl;

    @Column(name = "photo_profil_file_id")
    private UUID photoProfilFileId;

    @Column(name = "photo_couverture_url")
    private String photoCouvertureUrl;

    @Column(name = "photo_couverture_file_id")
    private UUID photoCouvertureFileId;

    // ============ RELATIONS ============
    
    @OneToMany(mappedBy = "utilisateur", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<EmailVerificationToken> emailVerificationTokens;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<RefreshToken> refreshTokens;

    @OneToMany(mappedBy = "utilisateur", cascade = CascadeType.ALL)
    private List<PasswordResetToken> passwordResetTokens;

    @OneToMany(mappedBy = "utilisateur", cascade = CascadeType.ALL)
    private List<ConsentementRGPD> consentements;

    @PrePersist
    protected void onCreate() {
        if (photoProfilUrl == null) {
            photoProfilUrl = "https://ui-avatars.com/api/?name=" + 
                (prenom != null ? prenom : "") + "+" + 
                (nom != null ? nom : "User") + 
                "&background=6366f1&color=fff&size=128";
        }
        if (dateInscription == null) {
            dateInscription = LocalDateTime.now();
        }
        if (statut == null) {
            statut = StatutCompte.EN_ATTENTE_VERIFICATION;
        }
        if (estActif == null) {
            estActif = false;
        }
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        if (role == null) {
            return List.of();
        }
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() {
        return motDePasseHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return estActif != null ? estActif : true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return estActif != null ? estActif : true;
    }
}