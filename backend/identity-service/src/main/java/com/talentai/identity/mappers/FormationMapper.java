package com.talentai.identity.mapper;

import com.talentai.identity.dto.FormationDTO;
import com.talentai.identity.entity.Formation;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class FormationMapper {

    public FormationDTO toDTO(Formation formation) {
        if (formation == null) {
            return null;
        }

        return FormationDTO.builder()
            .id(formation.getId())
            .etablissement(formation.getEtablissement())
            .diplome(formation.getDiplome())
            .domaine(formation.getDomaine())
            .niveau(formation.getNiveau())
            .dateDebut(formation.getDateDebut())
            .dateFin(formation.getDateFin())
            .enCours(formation.getEnCours())
            .description(formation.getDescription())
            .moyenne(formation.getMoyenne())
            .competencesAcquises(formation.getCompetencesAcquises())
            .estActif(formation.getEstActif())
            .ordreAffichage(formation.getOrdreAffichage())
            .dateCreation(formation.getDateCreation())
            .dateModification(formation.getDateModification())
            .utilisateurId(formation.getUtilisateur() != null ? formation.getUtilisateur().getId() : null)
            .build();
    }

    public List<FormationDTO> toDTOList(List<Formation> formations) {
        if (formations == null) {
            return List.of();
        }
        return formations.stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    public Formation toEntity(FormationDTO dto) {
        if (dto == null) {
            return null;
        }

        Formation formation = new Formation();
        formation.setId(dto.getId());
        formation.setEtablissement(dto.getEtablissement());
        formation.setDiplome(dto.getDiplome());
        formation.setDomaine(dto.getDomaine());
        formation.setNiveau(dto.getNiveau());
        formation.setDateDebut(dto.getDateDebut());
        formation.setDateFin(dto.getDateFin());
        formation.setEnCours(dto.getEnCours());
        formation.setDescription(dto.getDescription());
        formation.setMoyenne(dto.getMoyenne());
        formation.setCompetencesAcquises(dto.getCompetencesAcquises());
        formation.setEstActif(dto.getEstActif());
        formation.setOrdreAffichage(dto.getOrdreAffichage());
        formation.setDateCreation(dto.getDateCreation());
        formation.setDateModification(dto.getDateModification());
        
        return formation;
    }
}