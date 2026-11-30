package com.talentai.identity.repository;

import com.talentai.identity.entity.Candidat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface CandidatRepository extends JpaRepository<Candidat, UUID> {
}
