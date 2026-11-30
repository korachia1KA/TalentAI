package com.talentai.messaging.repository;

import com.talentai.messaging.entity.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface MessageRepository extends JpaRepository<Message, UUID> {

    @Query("SELECT m FROM Message m WHERE m.conversationId = :conversationId AND m.isDeleted = false ORDER BY m.createdAt DESC")
    Page<Message> findByConversationId(@Param("conversationId") UUID conversationId, Pageable pageable);

    @Query("SELECT m FROM Message m WHERE m.conversationId = :conversationId AND m.id < :beforeId AND m.isDeleted = false ORDER BY m.createdAt DESC")
    Page<Message> findMessagesBefore(@Param("conversationId") UUID conversationId,
                                     @Param("beforeId") UUID beforeId,
                                     Pageable pageable);

    @Modifying
    @Transactional
    @Query("UPDATE Message m SET m.isRead = true, m.readAt = :readAt WHERE m.conversationId = :conversationId AND m.senderId != :userId AND m.isRead = false")
    int markAllAsRead(@Param("conversationId") UUID conversationId,
                      @Param("userId") UUID userId,
                      @Param("readAt") LocalDateTime readAt);

    @Query("SELECT COUNT(m) FROM Message m WHERE m.conversationId = :conversationId AND m.isRead = false AND m.senderId != :userId AND m.isDeleted = false")
    long countUnreadMessages(@Param("conversationId") UUID conversationId, @Param("userId") UUID userId);

    @Query("SELECT m FROM Message m WHERE m.senderId = :senderId AND m.receiverId = :receiverId AND m.isDeleted = false ORDER BY m.createdAt DESC")
    List<Message> findMessagesBetween(@Param("senderId") UUID senderId, @Param("receiverId") UUID receiverId);
}