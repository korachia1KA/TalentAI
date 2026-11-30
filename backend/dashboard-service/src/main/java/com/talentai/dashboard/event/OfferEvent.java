package com.talentai.dashboard.event;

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
public class OfferEvent {
    private UUID offreId;
    private String eventType;
    private LocalDateTime timestamp;
}