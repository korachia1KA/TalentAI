package com.talentai.offer.dto;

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
public class VueOffreStatistiqueDTO {
    private UUID offreId;
    private String titre;
    private Long totalVues;
    private Long vuesUniques;
    private LocalDateTime derniereConsultation;
}