package com.talentai.offer.repository;

import com.talentai.offer.entity.VueOffre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VueOffreRepository extends JpaRepository<VueOffre, UUID> {

    // ✅ Un utilisateur unique avec sa dernière consultation
    @Query("SELECT v.utilisateurId, MAX(v.dateConsultation) FROM VueOffre v " +
           "WHERE v.offre.id = :offreId " +
           "GROUP BY v.utilisateurId " +
           "ORDER BY MAX(v.dateConsultation) DESC")
    List<Object[]> findVisiteursByOffreId(@Param("offreId") UUID offreId);

    @Query("SELECT COUNT(DISTINCT v.utilisateurId) FROM VueOffre v WHERE v.offre.id = :offreId")
    Long countDistinctUtilisateurByOffreId(@Param("offreId") UUID offreId);

    long countByOffreId(UUID offreId);

    boolean existsByOffreIdAndUtilisateurId(UUID offreId, UUID utilisateurId);

 // ✅ Récupérer la dernière vue d'un utilisateur pour une offre
    @Query("SELECT MAX(v.dateConsultation) FROM VueOffre v WHERE v.offre.id = :offreId AND v.utilisateurId = :utilisateurId")
    Optional<LocalDateTime> findLastConsultationByOffreIdAndUtilisateurId(
            @Param("offreId") UUID offreId, 
            @Param("utilisateurId") UUID utilisateurId);

    @Query("SELECT v.offre.id, v.offre.titre, COUNT(v) as totalVues, " +
           "COUNT(DISTINCT v.utilisateurId) as vuesUniques, MAX(v.dateConsultation) as derniereConsultation " +
           "FROM VueOffre v WHERE v.offre.recruteurId = :recruteurId " +
           "GROUP BY v.offre.id, v.offre.titre")
    List<Object[]> findVueStatistiquesByRecruteur(@Param("recruteurId") UUID recruteurId);
	 

    // ✅ Récupérer la dernière vue de l'utilisateur pour une offre
    @Query("SELECT v FROM VueOffre v WHERE v.offre.id = :offreId AND v.utilisateurId = :utilisateurId ORDER BY v.dateConsultation DESC LIMIT 1")
    Optional<VueOffre> findLastByOffreIdAndUtilisateurId(@Param("offreId") UUID offreId, @Param("utilisateurId") UUID utilisateurId);

}