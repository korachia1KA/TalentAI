package com.talentai.offer.repository;

import com.talentai.offer.entity.Competence;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CompetenceRepository extends JpaRepository<Competence, UUID> {

    // ✅ Recherche par nom
    Optional<Competence> findByNom(String nom);
    
    // ✅ Recherche par nom (insensible à la casse)
    Optional<Competence> findByNomIgnoreCase(String nom);
    
    // ✅ Vérifier l'existence par nom
    boolean existsByNom(String nom);
    
    // ✅ Vérifier l'existence par nom (insensible à la casse)
    boolean existsByNomIgnoreCase(String nom);
    
    // ✅ Recherche par nom contenant
    List<Competence> findByNomContainingIgnoreCase(String nom);
    
    // ✅ Compétences validées
    List<Competence> findByValideeFalse();
    
    // ✅ Compétences non validées
    List<Competence> findByValideeTrue();
    
    // ✅ Recherche par nom contenant et validées
    List<Competence> findByNomContainingIgnoreCaseAndValideeTrue(String nom);

    // ============================================================
    // ✅ REQUÊTES POUR LA RELATION MANYTOMANY
    // ============================================================

    /**
     * Récupérer les compétences d'un utilisateur (validées uniquement)
     */
    @Query("SELECT c FROM Competence c JOIN c.utilisateurIds u WHERE u = :utilisateurId AND c.validee = true")
    List<Competence> findCompetencesByUtilisateurId(@Param("utilisateurId") UUID utilisateurId);

    /**
     * Récupérer toutes les compétences d'un utilisateur (même non validées)
     */
    @Query("SELECT c FROM Competence c JOIN c.utilisateurIds u WHERE u = :utilisateurId")
    List<Competence> findAllCompetencesByUtilisateurId(@Param("utilisateurId") UUID utilisateurId);

    /**
     * Vérifier si un utilisateur possède une compétence
     */
    @Query("SELECT COUNT(c) > 0 FROM Competence c JOIN c.utilisateurIds u WHERE u = :utilisateurId AND LOWER(c.nom) = LOWER(:nom)")
    boolean existsByUtilisateurIdAndNomIgnoreCase(@Param("utilisateurId") UUID utilisateurId, @Param("nom") String nom);

    /**
     * Compter les compétences d'un utilisateur
     */
    @Query("SELECT COUNT(c) FROM Competence c JOIN c.utilisateurIds u WHERE u = :utilisateurId")
    long countByUtilisateurId(@Param("utilisateurId") UUID utilisateurId);

    // ============================================================
    // ✅ SUPPRESSION - CORRIGÉ (plus de utilisateurId)
    // ============================================================

    /**
     * Supprimer toutes les compétences d'un utilisateur
     * On utilise une requête native car on travaille sur la table de liaison
     */
    @Modifying
    @Transactional
    @Query(value = "DELETE FROM utilisateur_competences WHERE utilisateur_id = :utilisateurId", nativeQuery = true)
    void deleteAllByUtilisateurId(@Param("utilisateurId") UUID utilisateurId);

    /**
     * Supprimer une compétence spécifique d'un utilisateur
     */
    @Modifying
    @Transactional
    @Query(value = "DELETE FROM utilisateur_competences WHERE utilisateur_id = :utilisateurId AND competence_id = :competenceId", nativeQuery = true)
    void deleteByUtilisateurIdAndCompetenceId(@Param("utilisateurId") UUID utilisateurId, @Param("competenceId") UUID competenceId);

    /**
     * Récupérer les IDs des utilisateurs pour une compétence
     */
    @Query(value = "SELECT utilisateur_id FROM utilisateur_competences WHERE competence_id = :competenceId", nativeQuery = true)
    List<UUID> findUtilisateurIdsByCompetenceId(@Param("competenceId") UUID competenceId);
}