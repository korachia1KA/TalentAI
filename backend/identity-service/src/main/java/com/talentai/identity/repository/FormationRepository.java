package com.talentai.identity.repository;

import com.talentai.identity.entity.Formation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Repository
public interface FormationRepository extends JpaRepository<Formation, UUID> {

    List<Formation> findByUtilisateurIdAndEstActifTrueOrderByOrdreAffichageAscDateDebutDesc(UUID utilisateurId);

    List<Formation> findByUtilisateurIdOrderByDateDebutDesc(UUID utilisateurId);

    @Modifying
    @Transactional
    @Query("UPDATE Formation f SET f.estActif = false WHERE f.utilisateur.id = :utilisateurId AND f.id = :formationId")
    void softDeleteByUtilisateurIdAndFormationId(@Param("utilisateurId") UUID utilisateurId, @Param("formationId") UUID formationId);
}