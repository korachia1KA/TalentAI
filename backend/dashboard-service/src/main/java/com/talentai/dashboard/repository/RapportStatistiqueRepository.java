
package com.talentai.dashboard.repository;

import com.talentai.dashboard.entity.RapportStatistique;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface RapportStatistiqueRepository extends JpaRepository<RapportStatistique, UUID> {

}