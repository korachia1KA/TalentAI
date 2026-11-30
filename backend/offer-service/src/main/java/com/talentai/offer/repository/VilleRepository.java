package com.talentai.offer.repository;

import com.talentai.offer.entity.Ville;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;


@Repository
public interface VilleRepository extends JpaRepository<Ville, UUID> {

    Optional<Ville> findByNom(String nom);

    boolean existsByNomAndPays(String nom, String pays);

    List<Ville> findByNomContainingIgnoreCase(String nom);

    List<Ville> findByValideeTrue();
    List<Ville> findByValideeFalse();
    List<Ville> findByNomContainingIgnoreCaseAndValideeTrue(String nom);
}