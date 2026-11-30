package com.talentai.messaging.repository;

import com.talentai.messaging.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ConversationRepository extends JpaRepository<Conversation, UUID> {

    @Query("SELECT DISTINCT c FROM Conversation c " +
            "JOIN c.participants p " +
            "WHERE p.userId = :userId AND c.isActive = true " +
            "ORDER BY c.lastMessageAt DESC NULLS LAST")
    List<Conversation> findConversationsByUserId(@Param("userId") UUID userId);

    @Query("SELECT c FROM Conversation c " +
            "JOIN c.participants p1 " +
            "JOIN c.participants p2 " +
            "WHERE c.isGroup = false " +
            "AND p1.userId = :userId1 " +
            "AND p2.userId = :userId2 " +
            "AND c.isActive = true")
    Optional<Conversation> findDirectConversation(@Param("userId1") UUID userId1,
                                                  @Param("userId2") UUID userId2);

    @Query("SELECT COUNT(p) FROM Conversation c JOIN c.participants p WHERE c.id = :conversationId")
    int countParticipants(@Param("conversationId") UUID conversationId);
}