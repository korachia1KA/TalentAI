package com.talentai.file.repository;

import com.talentai.file.entity.Fichier;
import com.talentai.file.enums.TypeFichier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FichierRepository extends JpaRepository<Fichier, UUID> {

    List<Fichier> findByProprietaireId(UUID proprietaireId);

    List<Fichier> findByProprietaireIdAndTypeFichier(UUID proprietaireId, TypeFichier typeFichier);

    long countByProprietaireIdAndTypeFichier(UUID proprietaireId, TypeFichier typeFichier);

    Optional<Fichier> findByNomStockage(String nomStockage);

    boolean existsByNomStockage(String nomStockage);

    void deleteByProprietaireIdAndTypeFichier(UUID proprietaireId, TypeFichier typeFichier);

    Optional<Fichier> findByIdAndProprietaireId(UUID id, UUID proprietaireId);

    Optional<Fichier> findByProprietaireIdAndEstPrincipalTrue(@Param("userId") UUID userId);

    Optional<Fichier> findByProprietaireIdAndEstParDefautTrue(@Param("userId") UUID userId);

    @Modifying
    @Query("UPDATE Fichier f SET f.estPrincipal = false WHERE f.proprietaireId = :userId AND f.typeFichier = 'CV'")
    void resetCvPrincipal(@Param("userId") UUID userId);

    @Modifying
    @Query("UPDATE Fichier f SET f.estParDefaut = false WHERE f.proprietaireId = :userId AND f.typeFichier = 'LETTRE_MOTIVATION'")
    void resetLettreParDefaut(@Param("userId") UUID userId);

    // ✅ Récupère les CV d'un utilisateur triés par ordre principal puis par date
    @Query("SELECT f FROM Fichier f WHERE f.proprietaireId = :userId AND f.typeFichier = :typeFichier ORDER BY f.estPrincipal DESC, f.dateTeleversement DESC")
    List<Fichier> findCvsByUserId(@Param("userId") UUID userId, @Param("typeFichier") TypeFichier typeFichier);

    // ✅ Récupère les lettres d'un utilisateur triées par ordre par défaut puis par date
    @Query("SELECT f FROM Fichier f WHERE f.proprietaireId = :userId AND f.typeFichier = :typeFichier ORDER BY f.estParDefaut DESC, f.dateTeleversement DESC")
    List<Fichier> findLettresByUserId(@Param("userId") UUID userId, @Param("typeFichier") TypeFichier typeFichier);
}