package com.talentai.offer.repository;

import com.talentai.offer.entity.OffreCompetenceRequise;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface OffreCompetenceRequiseRepository extends JpaRepository<OffreCompetenceRequise, UUID> {
}