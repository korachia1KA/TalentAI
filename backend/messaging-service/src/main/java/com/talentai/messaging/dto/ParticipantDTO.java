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
public class ParticipantDTO {
    private UUID userId;
    private String name;
    private String email;
    private String avatar;
    private Boolean isAdmin;
    private Boolean isActive;
    private Integer unreadCount;
    private LocalDateTime lastReadAt;
    private Boolean isOnline;
    private LocalDateTime lastOnlineAt;
    private Boolean notificationsEnabled;
    private Boolean soundEnabled;
}