package com.talentai.identity.repository;

import com.talentai.identity.entity.Langue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Repository
public interface LangueRepository extends JpaRepository<Langue, UUID> {

    List<Langue> findByUtilisateurIdAndEstActifTrueOrderByOrdreAffichageAsc(UUID utilisateurId);

    List<Langue> findByUtilisateurIdOrderByOrdreAffichageAsc(UUID utilisateurId);

    @Modifying
    @Transactional
    @Query("UPDATE Langue l SET l.estActif = false WHERE l.utilisateur.id = :utilisateurId AND l.id = :langueId")
    void softDeleteByUtilisateurIdAndLangueId(@Param("utilisateurId") UUID utilisateurId, @Param("langueId") UUID langueId);
}