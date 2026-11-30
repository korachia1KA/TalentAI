package com.talentai.messaging.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConversationDTO {
    private UUID id;
    private Boolean isGroup;
    private String groupName;
    private String groupAvatar;
    private String lastMessage;
    private LocalDateTime lastMessageAt;
    private List<ParticipantDTO> participants;
    private Long unreadCount;
}

