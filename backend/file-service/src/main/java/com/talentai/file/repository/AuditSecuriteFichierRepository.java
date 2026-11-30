package com.talentai.file.repository;

import com.talentai.file.entity.AuditSecuriteFichier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;

@Repository
public interface AuditSecuriteFichierRepository extends JpaRepository<AuditSecuriteFichier, UUID> {
}