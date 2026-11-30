package com.talentai.messaging.repository;

import com.talentai.messaging.entity.Participant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface ParticipantRepository extends JpaRepository<Participant, UUID> {

    List<Participant> findByUserId(UUID userId);

    @Query("SELECT p FROM Participant p WHERE p.conversation.id = :conversationId AND p.userId = :userId")
    Participant findByConversationIdAndUserId(@Param("conversationId") UUID conversationId,
                                              @Param("userId") UUID userId);

    @Query("SELECT p FROM Participant p WHERE p.conversation.id = :conversationId AND p.isActive = true")
    List<Participant> findActiveParticipantsByConversationId(@Param("conversationId") UUID conversationId);

    @Query("SELECT COUNT(p) FROM Participant p WHERE p.conversation.id = :conversationId AND p.isActive = true")
    int countActiveParticipants(@Param("conversationId") UUID conversationId);
}