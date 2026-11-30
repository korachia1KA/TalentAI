package com.talentai.identity.repository;

import com.talentai.identity.entity.Recruteur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface RecruteurRepository extends JpaRepository<Recruteur, UUID> {
}
