package com.talentai.identity.repository;

import com.talentai.identity.entity.Certification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Repository
public interface CertificationRepository extends JpaRepository<Certification, UUID> {

    List<Certification> findByUtilisateurIdAndEstActifTrueOrderByOrdreAffichageAscDateObtentionDesc(UUID utilisateurId);

    List<Certification> findByUtilisateurIdOrderByDateObtentionDesc(UUID utilisateurId);

    @Modifying
    @Transactional
    @Query("UPDATE Certification c SET c.estActif = false WHERE c.utilisateur.id = :utilisateurId AND c.id = :certificationId")
    void softDeleteByUtilisateurIdAndCertificationId(@Param("utilisateurId") UUID utilisateurId, @Param("certificationId") UUID certificationId);
}