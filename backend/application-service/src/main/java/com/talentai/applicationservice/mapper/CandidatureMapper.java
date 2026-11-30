package com.talentai.applicationservice.mapper;

import com.talentai.applicationservice.dto.*;
import com.talentai.applicationservice.entity.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.Named;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface CandidatureMapper {

    // ---------- Entite -> DTO simple (vue liste) ----------
    @Mapping(target = "scoreTechnique", source = "rapportAnalyseIA.scoreMatching.scoreTechnique")
    CandidatureDTO toDTO(Candidature candidature);

    List<CandidatureDTO> toDTOList(List<Candidature> candidatures);

    // ---------- Entite -> DTO detaille ----------
    @Mapping(target = "analyseIADisponible", expression = "java(candidature.getRapportAnalyseIA() != null "
            + "&& Boolean.TRUE.equals(candidature.getRapportAnalyseIA().estComplet()))")
    @Mapping(target = "scoreMatching", source = "rapportAnalyseIA.scoreMatching")
    @Mapping(target = "profilComportemental", source = "rapportAnalyseIA.profilComportemental")
    @Mapping(target = "guideEntretien", source = "rapportAnalyseIA.guideEntretien")
    @Mapping(target = "notesInternes", source = "notesInternes")
    CandidatureDetailDTO toDetailDTO(Candidature candidature);

    ScoreMatchingDTO toScoreMatchingDTO(ScoreMatching scoreMatching);

    ProfilComportementalDTO toProfilComportementalDTO(ProfilComportemental profilComportemental);

    GuideEntretienDTO toGuideEntretienDTO(GuideEntretien guideEntretien);

    // ---------- DTO de creation -> Entite ----------
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "statut", ignore = true)
    @Mapping(target = "candidatId", ignore = true)
    @Mapping(target = "dateSoumission", ignore = true)
    @Mapping(target = "dateDerniereModification", ignore = true)
    @Mapping(target = "rapportAnalyseIA", ignore = true)
    @Mapping(target = "notesInternes", ignore = true)
    Candidature toEntity(CandidatureCreateDTO dto);

    // ---------- NoteInterne ----------
    NoteInterneDTO toNoteInterneDTO(NoteInterne noteInterne);

    List<NoteInterneDTO> toNoteInterneDTOList(List<NoteInterne> notes);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "dateCreation", ignore = true)
    @Mapping(target = "candidature", ignore = true)
    NoteInterne toNoteInterneEntity(NoteInterneCreateDTO dto);
}
