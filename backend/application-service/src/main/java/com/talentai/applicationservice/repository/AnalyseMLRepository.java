package com.talentai.applicationservice.repository;

import com.talentai.applicationservice.entity.AnalyseML;
import com.talentai.applicationservice.entity.Candidature;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AnalyseMLRepository
        extends JpaRepository<AnalyseML, UUID> {

    List<AnalyseML> findByCandidatureId(UUID candidatureId);

    Optional<AnalyseML> findByCandidatureIdAndModelName(
            UUID candidatureId,
            String modelName
    );
}