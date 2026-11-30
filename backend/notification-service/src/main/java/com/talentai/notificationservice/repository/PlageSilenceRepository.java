package com.talentai.notificationservice.repository;

import com.talentai.notificationservice.entity.PlageSilence;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PlageSilenceRepository extends JpaRepository<PlageSilence, UUID> {

    List<PlageSilence> findByUtilisateurId(UUID utilisateurId);
}
