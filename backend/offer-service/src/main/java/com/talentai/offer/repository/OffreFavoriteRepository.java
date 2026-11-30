package com.talentai.offer.repository;

import com.talentai.offer.entity.OffreFavorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OffreFavoriteRepository extends JpaRepository<OffreFavorite, UUID> {

    List<OffreFavorite> findByCandidatId(UUID candidatId);

    Optional<OffreFavorite> findByCandidatIdAndOffreId(UUID candidatId, UUID offreId);

    boolean existsByCandidatIdAndOffreId(UUID candidatId, UUID offreId);

    void deleteByCandidatIdAndOffreId(UUID candidatId, UUID offreId);
}