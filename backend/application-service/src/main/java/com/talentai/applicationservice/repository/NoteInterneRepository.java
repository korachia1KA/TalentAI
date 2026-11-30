package com.talentai.applicationservice.repository;

import com.talentai.applicationservice.entity.NoteInterne;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface NoteInterneRepository extends JpaRepository<NoteInterne, UUID> {

    List<NoteInterne> findByCandidatureIdOrderByDateCreationDesc(UUID candidatureId);
    void deleteByCandidatureId(UUID candidatureId);

}
