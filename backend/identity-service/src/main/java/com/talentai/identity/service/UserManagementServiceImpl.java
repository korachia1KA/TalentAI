package com.talentai.identity.service;

import com.talentai.identity.dto.UserDTO;
import com.talentai.identity.dto.UserFilterDTO;
import com.talentai.identity.dto.UserListResponse;
import com.talentai.identity.dto.UserUpdateRequest;
import com.talentai.identity.entity.*;
import com.talentai.identity.entity.enums.Role;
import com.talentai.identity.entity.enums.StatutCompte;
import com.talentai.identity.exception.ResourceNotFoundException;
import com.talentai.identity.repository.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserManagementServiceImpl implements UserManagementService {

    private final UtilisateurRepository utilisateurRepository;
    private final CandidatRepository candidatRepository;
    private final RecruteurRepository recruteurRepository;
    private final AdministrateurRepository administrateurRepository;
    private final EntrepriseRepository entrepriseRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final ConsentementRGPDRepository consentementRGPDRepository;
    private final PasswordEncoder passwordEncoder;

    @PersistenceContext
    private EntityManager entityManager;

    // ============================================================
    // 1. LISTER LES UTILISATEURS
    // ============================================================
    @Override
    @Transactional(readOnly = true)
    public UserListResponse getUsers(UserFilterDTO filter) {
        log.info("📋 Recherche d'utilisateurs avec filtres: {}", filter);

        int page = filter.getPage() != null ? filter.getPage() : 0;
        int size = filter.getSize() != null ? filter.getSize() : 20;
        String sortBy = filter.getSortBy() != null ? filter.getSortBy() : "dateInscription";
        Sort.Direction direction = filter.getSortDirection() != null &&
                filter.getSortDirection().equalsIgnoreCase("asc") ?
                Sort.Direction.ASC : Sort.Direction.DESC;

        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));

        Page<Utilisateur> userPage;

        if (filter.getSearch() != null && !filter.getSearch().isBlank()) {
            String search = "%" + filter.getSearch().toLowerCase() + "%";
            userPage = utilisateurRepository.findBySearchCriteria(
                    search,
                    filter.getRole(),
                    filter.getStatut(),
                    filter.getEstActif(),
                    filter.getEntrepriseNom(),
                    pageable
            );
        } else {
            userPage = utilisateurRepository.findByFilterCriteria(
                    filter.getRole(),
                    filter.getStatut(),
                    filter.getEstActif(),
                    filter.getEntrepriseNom(),
                    pageable
            );
        }

        List<UserDTO> userDTOs = userPage.getContent().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return UserListResponse.builder()
                .users(userDTOs)
                .totalElements(userPage.getTotalElements())
                .totalPages(userPage.getTotalPages())
                .currentPage(page)
                .pageSize(size)
                .build();
    }

    // ============================================================
    // 2. RÉCUPÉRER UN UTILISATEUR PAR ID
    // ============================================================
    @Override
    @Transactional(readOnly = true)
    public UserDTO getUserById(UUID id) {
        log.info("🔍 Recherche de l'utilisateur avec ID: {}", id);
        Utilisateur user = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + id));
        return convertToDTO(user);
    }

    // ============================================================
    // 3. RÉCUPÉRER UN UTILISATEUR PAR EMAIL
    // ============================================================
    @Override
    @Transactional(readOnly = true)
    public UserDTO getUserByEmail(String email) {
        log.info("🔍 Recherche de l'utilisateur avec email: {}", email);
        Utilisateur user = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'email: " + email));
        return convertToDTO(user);
    }

    // ============================================================
    // 4. METTRE À JOUR UN UTILISATEUR (avec changement de rôle)
    // ============================================================
    @Override
    @Transactional
    public UserDTO updateUser(UUID id, UserUpdateRequest request) {
        log.info("✏️ Mise à jour de l'utilisateur: {}", id);

        Utilisateur user = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + id));

        Role oldRole = user.getRole();
        Role newRole = request.getRole() != null ? request.getRole() : oldRole;

        // Mise à jour des champs communs
        if (request.getEmail() != null) {
            if (!request.getEmail().equals(user.getEmail()) &&
                    utilisateurRepository.existsByEmail(request.getEmail())) {
                throw new IllegalArgumentException("Cet email est déjà utilisé par un autre compte.");
            }
            user.setEmail(request.getEmail());
        }

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            user.setMotDePasseHash(passwordEncoder.encode(request.getPassword()));
        }

        if (request.getNom() != null) user.setNom(request.getNom());
        if (request.getPrenom() != null) user.setPrenom(request.getPrenom());
        if (request.getTelephone() != null) user.setTelephone(request.getTelephone());
        if (request.getStatut() != null) user.setStatut(request.getStatut());
        if (request.getEstActif() != null) user.setEstActif(request.getEstActif());

        // ============================================================
        // Gestion du changement de rôle (héritage JOINED)
        // ============================================================
        if (newRole != oldRole) {
            // 1. Sauvegarder les données communes dans des variables
            UUID userId = user.getId();
            String email = user.getEmail();
            String passwordHash = user.getMotDePasseHash();
            String nom = user.getNom();
            String prenom = user.getPrenom();
            String telephone = user.getTelephone();
            LocalDateTime dateInscription = user.getDateInscription();
            LocalDateTime dateDerniereConnexion = user.getDateDerniereConnexion();
            StatutCompte statut = user.getStatut();
            Boolean estActif = user.getEstActif();

            // 2. Supprimer l'ancien enfant
            if (user instanceof Candidat) {
                candidatRepository.deleteById(id);
            } else if (user instanceof Recruteur) {
                recruteurRepository.deleteById(id);
            } else if (user instanceof Administrateur) {
                administrateurRepository.deleteById(id);
            }

            // 3. Supprimer le parent
            utilisateurRepository.deleteById(id);
            entityManager.flush();

            // 4. Créer le nouvel utilisateur avec le nouveau rôle
            Utilisateur updatedUser;
            switch (newRole) {
                case CANDIDAT:
                    Candidat candidat = new Candidat();
                    candidat.setId(userId);
                    candidat.setEmail(email);
                    candidat.setMotDePasseHash(passwordHash);
                    candidat.setNom(nom);
                    candidat.setPrenom(prenom);
                    candidat.setTelephone(telephone);
                    candidat.setDateInscription(dateInscription);
                    candidat.setDateDerniereConnexion(dateDerniereConnexion);
                    candidat.setStatut(statut);
                    candidat.setRole(Role.CANDIDAT);
                    candidat.setEstActif(estActif);
                    candidat.setPhotoProfilUrl(
                        request.getPhotoProfilUrl() != null ? request.getPhotoProfilUrl() : "default-profile.png"
                    );
                    candidat.setNiveauEtude(null);
                    candidat.setNiveauExperience(null);
                    candidat.setDisponible(true);
                    candidat.setAdresse(null);
                    candidat.setCvPrincipalId(null);
                    candidat.setLettreMotivationDefautId(null);
                    updatedUser = candidatRepository.save(candidat);
                    break;

                case RECRUTEUR:
                    Recruteur recruteur = new Recruteur();
                    recruteur.setId(userId);
                    recruteur.setEmail(email);
                    recruteur.setMotDePasseHash(passwordHash);
                    recruteur.setNom(nom);
                    recruteur.setPrenom(prenom);
                    recruteur.setTelephone(telephone);
                    recruteur.setDateInscription(dateInscription);
                    recruteur.setDateDerniereConnexion(dateDerniereConnexion);
                    recruteur.setStatut(statut);
                    recruteur.setRole(Role.RECRUTEUR);
                    recruteur.setEstActif(estActif);
                    recruteur.setPoste(
                        request.getPoste() != null ? request.getPoste() : "Recruteur"
                    );
                    if (request.getEntrepriseNom() != null && !request.getEntrepriseNom().isBlank()) {
                        Entreprise entreprise = entrepriseRepository.findByNomIgnoreCase(request.getEntrepriseNom())
                                .orElseGet(() -> {
                                    Entreprise newEnt = new Entreprise();
                                    newEnt.setNom(request.getEntrepriseNom());
                                    newEnt.setVerifiee(false);
                                    newEnt.setSecteurActivite("Non spécifié");
                                    return entrepriseRepository.save(newEnt);
                                });
                        recruteur.setEntreprise(entreprise);
                    }
                    recruteur.setVerifieParAdmin(false);
                    updatedUser = recruteurRepository.save(recruteur);
                    break;

                case ADMINISTRATEUR:
                    Administrateur admin = new Administrateur();
                    admin.setId(userId);
                    admin.setEmail(email);
                    admin.setMotDePasseHash(passwordHash);
                    admin.setNom(nom);
                    admin.setPrenom(prenom);
                    admin.setTelephone(telephone);
                    admin.setDateInscription(dateInscription);
                    admin.setDateDerniereConnexion(dateDerniereConnexion);
                    admin.setStatut(statut);
                    admin.setRole(Role.ADMINISTRATEUR);
                    admin.setEstActif(estActif);
                    admin.setNiveauAcces("REGULAR");
                    updatedUser = administrateurRepository.save(admin);
                    break;

                default:
                    throw new IllegalArgumentException("Rôle non supporté: " + newRole);
            }

            // 5. Révoquer les tokens pour forcer la reconnexion
            refreshTokenRepository.revokeAllUserTokens(id);
            entityManager.flush();

            log.info("✅ Utilisateur {} changé de {} à {}", id, oldRole, newRole);
            return convertToDTO(updatedUser);
        }

        // ============================================================
        // Pas de changement de rôle
        // ============================================================
        if (user instanceof Candidat) {
            Candidat candidat = (Candidat) user;
            if (request.getPhotoProfilUrl() != null) {
                candidat.setPhotoProfilUrl(request.getPhotoProfilUrl());
            }
            candidat = candidatRepository.save(candidat);
            user = candidat;
        } else if (user instanceof Recruteur) {
            Recruteur recruteur = (Recruteur) user;
            if (request.getPoste() != null) {
                recruteur.setPoste(request.getPoste());
            }
            if (request.getEntrepriseNom() != null && !request.getEntrepriseNom().isBlank()) {
                Entreprise entreprise = entrepriseRepository.findByNomIgnoreCase(request.getEntrepriseNom())
                        .orElseGet(() -> {
                            Entreprise newEnt = new Entreprise();
                            newEnt.setNom(request.getEntrepriseNom());
                            newEnt.setVerifiee(false);
                            newEnt.setSecteurActivite("Non spécifié");
                            return entrepriseRepository.save(newEnt);
                        });
                recruteur.setEntreprise(entreprise);
            }
            recruteur = recruteurRepository.save(recruteur);
            user = recruteur;
        } else if (user instanceof Administrateur) {
            administrateurRepository.save((Administrateur) user);
        }

        Utilisateur updated = utilisateurRepository.save(user);
        log.info("✅ Utilisateur {} mis à jour (sans changement de rôle)", id);
        return convertToDTO(updated);
    }

    // ============================================================
    // 5. SUPPRIMER UN UTILISATEUR - VERSION JPA
    // ============================================================
    @Override
    @Transactional
    public void deleteUser(UUID id) {
        log.info("🗑️ Suppression de l'utilisateur: {}", id);

        Utilisateur user = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + id));

        // La cascade (CascadeType.ALL) s'occupe de tout supprimer automatiquement
        // grâce aux relations dans Utilisateur
        utilisateurRepository.delete(user);

        log.info("✅ Utilisateur {} supprimé avec succès (cascade JPA)", id);
    }

    // ============================================================
    // 6. ACTIVER UN UTILISATEUR
    // ============================================================
    @Override
    @Transactional
    public void activateUser(UUID id) {
        log.info("🟢 Activation de l'utilisateur: {}", id);
        Utilisateur user = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + id));
        user.setEstActif(true);
        user.setStatut(StatutCompte.ACTIF);
        utilisateurRepository.save(user);
        log.info("✅ Utilisateur {} activé", id);
    }

    // ============================================================
    // 7. DÉSACTIVER UN UTILISATEUR
    // ============================================================
    @Override
    @Transactional
    public void deactivateUser(UUID id) {
        log.info("🔴 Désactivation de l'utilisateur: {}", id);
        Utilisateur user = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + id));
        user.setEstActif(false);
        user.setStatut(StatutCompte.SUSPENDU);
        utilisateurRepository.save(user);
        refreshTokenRepository.revokeAllUserTokens(id);
        log.info("✅ Utilisateur {} désactivé et tokens révoqués", id);
    }

    // ============================================================
    // 8. CHANGER LE RÔLE D'UN UTILISATEUR
    // ============================================================
    @Override
    @Transactional
    public UserDTO changeUserRole(UUID id, String role) {
        log.info("🔄 Changement de rôle de l'utilisateur {} vers {}", id, role);

        Utilisateur user = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + id));

        Role newRole;
        try {
            newRole = Role.valueOf(role.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Rôle invalide : " + role + ". Valeurs acceptées : CANDIDAT, RECRUTEUR, ADMINISTRATEUR");
        }

        user.setRole(newRole);
        Utilisateur updated = utilisateurRepository.save(user);

        refreshTokenRepository.revokeAllUserTokens(id);

        log.info("✅ Rôle de l'utilisateur {} changé en {}", id, role);
        return convertToDTO(updated);
    }

    // ============================================================
    // 9. STATISTIQUES
    // ============================================================
    @Override
    @Transactional(readOnly = true)
    public long getTotalUsers() {
        return utilisateurRepository.count();
    }

    @Override
    @Transactional(readOnly = true)
    public long getActiveUsers() {
        return utilisateurRepository.countByEstActifTrue();
    }

    @Override
    @Transactional(readOnly = true)
    public long getUsersByRole(String role) {
        try {
            return utilisateurRepository.countByRole(Role.valueOf(role.toUpperCase()));
        } catch (IllegalArgumentException e) {
            return 0;
        }
    }

    // ============================================================
    // ✅ 10. CONVERSION UTILISATEUR → DTO - CORRIGÉE
    // ============================================================
    private UserDTO convertToDTO(Utilisateur user) {
        UserDTO.UserDTOBuilder builder = UserDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .nom(user.getNom())
                .prenom(user.getPrenom())
                .telephone(user.getTelephone())
                .dateInscription(user.getDateInscription())
                .dateDerniereConnexion(user.getDateDerniereConnexion())
                .statut(user.getStatut())
                .role(user.getRole())
                .estActif(user.getEstActif())
                // ✅ PHOTOS - POUR TOUS LES UTILISATEURS (AJOUTÉ)
                .photoProfilUrl(user.getPhotoProfilUrl())
                .photoProfilFileId(user.getPhotoProfilFileId())
                .photoCouvertureUrl(user.getPhotoCouvertureUrl())
                .photoCouvertureFileId(user.getPhotoCouvertureFileId())
                // ✅ CHAMPS COMMUNS (AJOUTÉ)
                .bio(user.getBio())
                .website(user.getWebsite())
                .localisation(user.getLocalisation())
                .disponibilite(user.getDisponibilite());

        // Champs spécifiques selon le rôle
        if (user instanceof Candidat) {
            Candidat candidat = (Candidat) user;
            builder.niveauEtude(candidat.getNiveauEtude() != null ? candidat.getNiveauEtude().name() : null)
                   .niveauExperience(candidat.getNiveauExperience() != null ? candidat.getNiveauExperience().name() : null)
                    .titre(candidat.getTitre())
                   .cvPrincipalId(candidat.getCvPrincipalId());
        } else if (user instanceof Recruteur) {
            Recruteur recruteur = (Recruteur) user;
            builder.poste(recruteur.getPoste());
            if (recruteur.getEntreprise() != null) {
                builder.entrepriseNom(recruteur.getEntreprise().getNom());
                builder.entrepriseDescription(recruteur.getEntreprise().getDescription());
            }
        } else if (user instanceof Administrateur) {
            Administrateur admin = (Administrateur) user;
            builder.niveauAcces(admin.getNiveauAcces())
                   .departement(admin.getDepartement());
        }

        return builder.build();
    }
}