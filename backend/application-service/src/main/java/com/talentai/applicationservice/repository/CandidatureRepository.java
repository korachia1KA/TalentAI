package com.talentai.applicationservice.repository;

import com.talentai.applicationservice.entity.Candidature;
import com.talentai.applicationservice.entity.StatutCandidature;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CandidatureRepository extends JpaRepository<Candidature, UUID> {

    List<Candidature> findByOffreId(UUID offreId);

    List<Candidature> findByCandidatId(UUID candidatId);

    Optional<Candidature> findByCandidatIdAndOffreId(UUID candidatId, UUID offreId);

    boolean existsByCandidatIdAndOffreId(UUID candidatId, UUID offreId);

    List<Candidature> findByStatut(StatutCandidature statut);

    @Query("SELECT c FROM Candidature c WHERE c.offreId = :offreId AND c.statut = :statut")
    List<Candidature> findByOffreIdAndStatut(@Param("offreId") UUID offreId,
                                              @Param("statut") StatutCandidature statut);

    long countByOffreIdAndStatutIn(UUID offreId, List<StatutCandidature> statuts);
}
