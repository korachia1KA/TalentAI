package com.talentai.messaging.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageDTO {
    private UUID id;
    private UUID conversationId;
    private UUID senderId;
    private String senderName;
    private UUID receiverId;
    private String content;
    private String contentType;
    private Boolean isRead;
    private Boolean isDelivered;
    private LocalDateTime createdAt;
    private LocalDateTime readAt;
}