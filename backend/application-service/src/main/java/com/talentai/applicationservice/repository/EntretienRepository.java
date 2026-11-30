// src/main/java/com/talentai/applicationservice/repository/EntretienRepository.java

package com.talentai.applicationservice.repository;

import com.talentai.applicationservice.entity.Entretien;
import com.talentai.applicationservice.entity.StatutEntretien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface EntretienRepository extends JpaRepository<Entretien, UUID> {

    List<Entretien> findByCandidatIdOrderByDateHeureAsc(UUID candidatId);

    List<Entretien> findByRecruteurIdOrderByDateHeureAsc(UUID recruteurId);

    List<Entretien> findByOffreIdOrderByDateHeureAsc(UUID offreId);

    List<Entretien> findByStatut(StatutEntretien statut);

    // ✅ AJOUTER CETTE MÉTHODE
    List<Entretien> findByCandidatureId(UUID candidatureId);

    List<Entretien> findByCandidatIdAndOffreId(UUID candidatId, UUID offreId);

    @Query("SELECT e FROM Entretien e WHERE e.dateHeure BETWEEN :debut AND :fin")
    List<Entretien> findByDateHeureBetween(
            @Param("debut") LocalDateTime debut,
            @Param("fin") LocalDateTime fin
    );

    @Query("SELECT e FROM Entretien e " +
            "WHERE (:candidatId IS NULL OR e.candidatId = :candidatId) " +
            "AND (:recruteurId IS NULL OR e.recruteurId = :recruteurId) " +
            "AND (:offreId IS NULL OR e.offreId = :offreId) " +
            "AND (:statut IS NULL OR e.statut = :statut) " +
            "AND e.dateHeure BETWEEN :debut AND :fin")
    List<Entretien> findByFiltres(
            @Param("candidatId") UUID candidatId,
            @Param("recruteurId") UUID recruteurId,
            @Param("offreId") UUID offreId,
            @Param("statut") StatutEntretien statut,
            @Param("debut") LocalDateTime debut,
            @Param("fin") LocalDateTime fin
    );
}