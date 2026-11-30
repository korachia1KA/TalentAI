package com.talentai.identity.repository;

import com.talentai.identity.entity.ConsentementRGPD;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Repository
public interface ConsentementRGPDRepository extends JpaRepository<ConsentementRGPD, UUID> {

    @Modifying
    @Query("DELETE FROM ConsentementRGPD c WHERE c.utilisateur.id = :utilisateurId")
    void deleteByUtilisateurId(@Param("utilisateurId") UUID utilisateurId);
}