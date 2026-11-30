// UtilisateurRepository.java - Version avec CAST explicite
package com.talentai.identity.repository;

import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.entity.enums.Role;
import com.talentai.identity.entity.enums.StatutCompte;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UtilisateurRepository extends JpaRepository<Utilisateur, UUID> {
    
    Optional<Utilisateur> findByEmail(String email);
    
    boolean existsByEmail(String email);
    
    long countByEstActifTrue();
    
    long countByRole(Role role);
    
    // ✅ Version avec CAST explicite pour convertir bytea en text
    @Query("SELECT u FROM Utilisateur u " +
           "LEFT JOIN u.entreprise e " +
           "WHERE (:role IS NULL OR u.role = :role) " +
           "AND (:statut IS NULL OR u.statut = :statut) " +
           "AND (:estActif IS NULL OR u.estActif = :estActif) " +
           "AND (:entrepriseNom IS NULL OR " +
           "(TYPE(u) = Recruteur AND " +
           "CAST(e.nom AS text) ILIKE CONCAT('%', CAST(:entrepriseNom AS text), '%')))")
    Page<Utilisateur> findByFilterCriteria(
            @Param("role") Role role,
            @Param("statut") StatutCompte statut,
            @Param("estActif") Boolean estActif,
            @Param("entrepriseNom") String entrepriseNom,
            Pageable pageable
    );
    
    // ✅ Version avec CAST pour la recherche
    @Query("SELECT u FROM Utilisateur u " +
           "LEFT JOIN u.entreprise e " +
           "WHERE (:search IS NULL OR " +
           "LOWER(u.email) LIKE LOWER(CONCAT('%', CAST(:search AS text), '%')) OR " +
           "LOWER(u.nom) LIKE LOWER(CONCAT('%', CAST(:search AS text), '%')) OR " +
           "LOWER(u.prenom) LIKE LOWER(CONCAT('%', CAST(:search AS text), '%'))) " +
           "AND (:role IS NULL OR u.role = :role) " +
           "AND (:statut IS NULL OR u.statut = :statut) " +
           "AND (:estActif IS NULL OR u.estActif = :estActif) " +
           "AND (:entrepriseNom IS NULL OR " +
           "(TYPE(u) = Recruteur AND " +
           "CAST(e.nom AS text) ILIKE CONCAT('%', CAST(:entrepriseNom AS text), '%')))")
    Page<Utilisateur> findBySearchCriteria(
            @Param("search") String search,
            @Param("role") Role role,
            @Param("statut") StatutCompte statut,
            @Param("estActif") Boolean estActif,
            @Param("entrepriseNom") String entrepriseNom,
            Pageable pageable
    );
    
    // ✅ Version simplifiée sans filtre entreprise
    @Query("SELECT u FROM Utilisateur u " +
           "WHERE (:role IS NULL OR u.role = :role) " +
           "AND (:statut IS NULL OR u.statut = :statut) " +
           "AND (:estActif IS NULL OR u.estActif = :estActif)")
    Page<Utilisateur> findByFilterCriteriaSimple(
            @Param("role") Role role,
            @Param("statut") StatutCompte statut,
            @Param("estActif") Boolean estActif,
            Pageable pageable
    );
}