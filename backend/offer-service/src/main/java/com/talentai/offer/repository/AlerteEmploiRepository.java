package com.talentai.offer.repository;

import com.talentai.offer.entity.AlerteEmploi;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AlerteEmploiRepository extends JpaRepository<AlerteEmploi, UUID> {

    List<AlerteEmploi> findByCandidatId(UUID candidatId);

    List<AlerteEmploi> findByActifTrue();

    List<AlerteEmploi> findByCandidatIdAndActifTrue(UUID candidatId);
}