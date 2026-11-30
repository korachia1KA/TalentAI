package com.talentai.offer.repository;

import com.talentai.offer.entity.SecteurActivite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SecteurActiviteRepository extends JpaRepository<SecteurActivite, UUID>{
    Optional<SecteurActivite> findByNom(String nom);

    boolean existsByNom(String nom);

    List<SecteurActivite> findByNomContainingIgnoreCase(String nom);

    List<SecteurActivite> findByValideeTrue();
    List<SecteurActivite> findByValideeFalse();
    List<SecteurActivite> findByNomContainingIgnoreCaseAndValideeTrue(String nom);
}
