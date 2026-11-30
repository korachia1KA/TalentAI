package com.talentai.identity.repository;

import com.talentai.identity.entity.Projet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProjetRepository extends JpaRepository<Projet, UUID> {

    List<Projet> findByUtilisateurIdAndEstActifTrueOrderByOrdreAffichageAscDateCreationDesc(UUID utilisateurId);

    List<Projet> findByUtilisateurIdOrderByDateCreationDesc(UUID utilisateurId);

    @Modifying
    @Transactional
    @Query("UPDATE Projet p SET p.estActif = false WHERE p.utilisateur.id = :utilisateurId AND p.id = :projetId")
    void softDeleteByUtilisateurIdAndProjetId(@Param("utilisateurId") UUID utilisateurId, @Param("projetId") UUID projetId);
}