package com.talentai.offer.repository;

import com.talentai.offer.entity.Offre;
import com.talentai.offer.entity.enums.StatutOffre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface OffreRepository extends JpaRepository<Offre, UUID> {

    List<Offre> findByStatut(StatutOffre statut);
    List<Offre> findByEntrepriseId(UUID entrepriseId);
    List<Offre> findByStatutAndDateExpirationAfter(StatutOffre statut, LocalDateTime date);
    List<Offre> findByStatutAndDateExpirationBefore(StatutOffre statut, LocalDateTime date);
List<Offre> findByRecruteurId(UUID recruteurId);

    @Modifying
    @Query("UPDATE Offre o SET o.nombreCandidatures = o.nombreCandidatures + 1 WHERE o.id = :id")
    void incrementCandidatures(@Param("id") UUID id);


    @Query("SELECT o FROM Offre o " +
            "WHERE (:titre IS NULL OR LOWER(o.titre) LIKE LOWER(CONCAT('%', :titre, '%'))) " +
            "AND (:villeId IS NULL OR o.ville.id = :villeId) " +
            "AND (:secteurId IS NULL OR o.secteur.id = :secteurId) " +
            "AND (:competenceId IS NULL OR EXISTS (SELECT oc FROM OffreCompetenceRequise oc WHERE oc.offre = o AND oc.competence.id = :competenceId)) " +
            "AND (:entrepriseId IS NULL OR o.entrepriseId = :entrepriseId) " +
            "AND (:statut IS NULL OR o.statut = :statut) " +
            "AND o.statut != 'SUPPRIMEE'")
    List<Offre> searchOffres(@Param("titre") String titre,
                             @Param("villeId") UUID villeId,
                             @Param("secteurId") UUID secteurId,
                             @Param("competenceId") UUID competenceId,
                             @Param("entrepriseId") UUID entrepriseId,
                             @Param("statut") StatutOffre statut);
}