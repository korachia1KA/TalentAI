package com.talentai.applicationservice.dto;

import com.talentai.applicationservice.entity.StatutCandidature;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CandidatureDetailDTO {

    private UUID id;
    private UUID candidatId;
    private UUID offreId;
    private UUID cvId;
    private UUID lettreMotivationId;
    private StatutCandidature statut;
    private LocalDateTime dateSoumission;
    private LocalDateTime dateDerniereModification;

    /** null tant que le pipeline IA n'a pas encore produit de resultat */
    private Boolean analyseIADisponible;
    private ScoreMatchingDTO scoreMatching;
    private ProfilComportementalDTO profilComportemental;
    private GuideEntretienDTO guideEntretien;

    private List<NoteInterneDTO> notesInternes;
}
