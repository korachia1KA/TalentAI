package com.talentai.identity.mapper;

import com.talentai.identity.dto.LangueDTO;
import com.talentai.identity.entity.Langue;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class LangueMapper {

    public LangueDTO toDTO(Langue langue) {
        if (langue == null) {
            return null;
        }

        return LangueDTO.builder()
            .id(langue.getId())
            .nom(langue.getNom())
            .niveau(langue.getNiveau())
            .estActif(langue.getEstActif())
            .ordreAffichage(langue.getOrdreAffichage())
            .dateCreation(langue.getDateCreation())
            .utilisateurId(langue.getUtilisateur() != null ? langue.getUtilisateur().getId() : null)
            .build();
    }

    public List<LangueDTO> toDTOList(List<Langue> langues) {
        if (langues == null) {
            return List.of();
        }
        return langues.stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    public Langue toEntity(LangueDTO dto) {
        if (dto == null) {
            return null;
        }

        Langue langue = new Langue();
        langue.setId(dto.getId());
        langue.setNom(dto.getNom());
        langue.setNiveau(dto.getNiveau());
        langue.setEstActif(dto.getEstActif());
        langue.setOrdreAffichage(dto.getOrdreAffichage());
        langue.setDateCreation(dto.getDateCreation());
        
        return langue;
    }
}