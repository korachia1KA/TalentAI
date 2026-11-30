package com.talentai.identity.mapper;

import com.talentai.identity.dto.CertificationDTO;
import com.talentai.identity.entity.Certification;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class CertificationMapper {

    public CertificationDTO toDTO(Certification certification) {
        if (certification == null) {
            return null;
        }

        return CertificationDTO.builder()
            .id(certification.getId())
            .nom(certification.getNom())
            .organisme(certification.getOrganisme())
            .dateObtention(certification.getDateObtention())
            .dateExpiration(certification.getDateExpiration())
            .urlCredential(certification.getUrlCredential())
            .identifiantCredential(certification.getIdentifiantCredential())
            .description(certification.getDescription())
            .estActif(certification.getEstActif())
            .ordreAffichage(certification.getOrdreAffichage())
            .dateCreation(certification.getDateCreation())
            .dateModification(certification.getDateModification())
            .utilisateurId(certification.getUtilisateur() != null ? certification.getUtilisateur().getId() : null)
            .build();
    }

    public List<CertificationDTO> toDTOList(List<Certification> certifications) {
        if (certifications == null) {
            return List.of();
        }
        return certifications.stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    public Certification toEntity(CertificationDTO dto) {
        if (dto == null) {
            return null;
        }

        Certification certification = new Certification();
        certification.setId(dto.getId());
        certification.setNom(dto.getNom());
        certification.setOrganisme(dto.getOrganisme());
        certification.setDateObtention(dto.getDateObtention());
        certification.setDateExpiration(dto.getDateExpiration());
        certification.setUrlCredential(dto.getUrlCredential());
        certification.setIdentifiantCredential(dto.getIdentifiantCredential());
        certification.setDescription(dto.getDescription());
        certification.setEstActif(dto.getEstActif());
        certification.setOrdreAffichage(dto.getOrdreAffichage());
        certification.setDateCreation(dto.getDateCreation());
        certification.setDateModification(dto.getDateModification());
        
        return certification;
    }
}