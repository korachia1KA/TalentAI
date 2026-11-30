package com.talentai.identity.repository;

import com.talentai.identity.entity.Experience;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Repository
public interface ExperienceRepository extends JpaRepository<Experience, UUID> {

    List<Experience> findByUtilisateurIdAndEstActifTrueOrderByOrdreAffichageAscDateDebutDesc(UUID utilisateurId);

    List<Experience> findByUtilisateurIdOrderByDateDebutDesc(UUID utilisateurId);

    @Modifying
    @Transactional
    @Query("UPDATE Experience e SET e.estActif = false WHERE e.utilisateur.id = :utilisateurId AND e.id = :experienceId")
    void softDeleteByUtilisateurIdAndExperienceId(@Param("utilisateurId") UUID utilisateurId, @Param("experienceId") UUID experienceId);
}