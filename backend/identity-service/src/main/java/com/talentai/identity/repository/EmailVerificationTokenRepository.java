package com.talentai.identity.repository;

import com.talentai.identity.entity.EmailVerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, UUID> {

    Optional<EmailVerificationToken> findByToken(String token);

    Optional<EmailVerificationToken> findByUtilisateurId(UUID utilisateurId);

    @Modifying
    @Query("DELETE FROM EmailVerificationToken t WHERE t.utilisateur.id = :utilisateurId")
    void deleteByUtilisateurId(@Param("utilisateurId") UUID utilisateurId);
}