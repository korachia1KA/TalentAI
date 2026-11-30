package com.talentai.identity.repository;

import com.talentai.identity.entity.Entreprise;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface EntrepriseRepository extends JpaRepository<Entreprise, UUID> {
    
    Optional<Entreprise> findByNomIgnoreCase(String nom);
    
    boolean existsByNomIgnoreCase(String nom);
}