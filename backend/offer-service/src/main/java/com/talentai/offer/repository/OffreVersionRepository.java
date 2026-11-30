package com.talentai.offer.repository;

import com.talentai.offer.entity.OffreVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface OffreVersionRepository extends JpaRepository<OffreVersion, UUID> {

    List<OffreVersion> findByOffreIdOrderByNumeroVersionDesc(UUID offreId);

}