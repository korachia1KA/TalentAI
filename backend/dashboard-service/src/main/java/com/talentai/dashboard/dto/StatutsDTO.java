package com.talentai.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StatutsDTO {
    // Admin
    private Long totalUtilisateurs;
    private Long totalCandidats;
    private Long totalRecruteurs;
    private Long totalOffres;
    private Long totalCandidatures;
    private Long totalOffresActives;
    private Long totalRecrutementsFinalises;
    private Long comptesActifs;
    private Long comptesInactifs;
    
    // Recruteur
    private Long mesOffres;
    private Long mesOffresActives;
    private Long mesOffresExpirees;
    private Long mesCandidaturesRecues;
    private Long mesCandidaturesEnAttente;
    private Long mesCandidaturesEntretien;
    private Long mesCandidaturesAcceptees;
    private Long mesCandidaturesRefusees;
    
    // Candidat
    private Long mesCandidatures;
    private Long mesFavoris;
    private Long nbOffresVues;
}