package com.talentai.identity.mapper;

import com.talentai.identity.dto.ExperienceDTO;
import com.talentai.identity.entity.Experience;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class ExperienceMapper {

    public ExperienceDTO toDTO(Experience experience) {
        if (experience == null) {
            return null;
        }

        return ExperienceDTO.builder()
            .id(experience.getId())
            .titre(experience.getTitre())
            .entreprise(experience.getEntreprise())
            .poste(experience.getPoste())
            .lieu(experience.getLieu())
            .typeEmploi(experience.getTypeEmploi())
            .dateDebut(experience.getDateDebut())
            .dateFin(experience.getDateFin())
            .enCours(experience.getEnCours())
            .description(experience.getDescription())
            .competencesAcquises(experience.getCompetencesAcquises())
            .estActif(experience.getEstActif())
            .ordreAffichage(experience.getOrdreAffichage())
            .dateCreation(experience.getDateCreation())
            .dateModification(experience.getDateModification())
            .utilisateurId(experience.getUtilisateur() != null ? experience.getUtilisateur().getId() : null)
            .build();
    }

    public List<ExperienceDTO> toDTOList(List<Experience> experiences) {
        if (experiences == null) {
            return List.of();
        }
        return experiences.stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    public Experience toEntity(ExperienceDTO dto) {
        if (dto == null) {
            return null;
        }

        Experience experience = new Experience();
        experience.setId(dto.getId());
        experience.setTitre(dto.getTitre());
        experience.setEntreprise(dto.getEntreprise());
        experience.setPoste(dto.getPoste());
        experience.setLieu(dto.getLieu());
        experience.setTypeEmploi(dto.getTypeEmploi());
        experience.setDateDebut(dto.getDateDebut());
        experience.setDateFin(dto.getDateFin());
        experience.setEnCours(dto.getEnCours());
        experience.setDescription(dto.getDescription());
        experience.setCompetencesAcquises(dto.getCompetencesAcquises());
        experience.setEstActif(dto.getEstActif());
        experience.setOrdreAffichage(dto.getOrdreAffichage());
        experience.setDateCreation(dto.getDateCreation());
        experience.setDateModification(dto.getDateModification());
        
        return experience;
    }
}