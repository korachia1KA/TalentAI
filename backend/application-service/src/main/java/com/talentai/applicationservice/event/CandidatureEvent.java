package com.talentai.applicationservice.event;  // ✅ BON PACKAGE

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
public class CandidatureEvent {
    private UUID candidatureId;
    private String statut;
    private String ancienStatut;
    private String eventType;
    private LocalDateTime timestamp;
}