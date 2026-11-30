package com.talentai.messaging.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageRequest {

    @NotNull(message = "L'ID de la conversation est requis")
    private UUID conversationId;

    @NotNull(message = "L'ID de l'expéditeur est requis")
    private UUID senderId;

    private UUID receiverId;

    @NotBlank(message = "Le contenu du message est requis")
    private String content;

    @Builder.Default
    private String contentType = "TEXT";
}