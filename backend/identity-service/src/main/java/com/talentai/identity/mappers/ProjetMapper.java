package com.talentai.identity.mapper;

import com.talentai.identity.dto.ProjetDTO;
import com.talentai.identity.entity.Projet;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class ProjetMapper {

    public ProjetDTO toDTO(Projet projet) {
        if (projet == null) {
            return null;
        }

        return ProjetDTO.builder()
            .id(projet.getId())
            .titre(projet.getTitre())
            .description(projet.getDescription())
            .role(projet.getRole())
            .statut(projet.getStatut())
            .dateDebut(projet.getDateDebut())
            .dateFin(projet.getDateFin())
            .enCours(projet.getEnCours())
            .urlProjet(projet.getUrlProjet())
            .urlRepo(projet.getUrlRepo())
            .imagePrincipale(projet.getImagePrincipale())
            .technologiePrincipale(projet.getTechnologiePrincipale())
            .technologies(projet.getTechnologies())
            .competencesAcquises(projet.getCompetencesAcquises())
            .estActif(projet.getEstActif())
            .ordreAffichage(projet.getOrdreAffichage())
            .dateCreation(projet.getDateCreation())
            .dateModification(projet.getDateModification())
            .utilisateurId(projet.getUtilisateur() != null ? projet.getUtilisateur().getId() : null)
            .build();
    }

    public List<ProjetDTO> toDTOList(List<Projet> projets) {
        if (projets == null) {
            return List.of();
        }
        return projets.stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    public Projet toEntity(ProjetDTO dto) {
        if (dto == null) {
            return null;
        }

        Projet projet = new Projet();
        projet.setId(dto.getId());
        projet.setTitre(dto.getTitre());
        projet.setDescription(dto.getDescription());
        projet.setRole(dto.getRole());
        projet.setStatut(dto.getStatut());
        projet.setDateDebut(dto.getDateDebut());
        projet.setDateFin(dto.getDateFin());
        projet.setEnCours(dto.getEnCours());
        projet.setUrlProjet(dto.getUrlProjet());
        projet.setUrlRepo(dto.getUrlRepo());
        projet.setImagePrincipale(dto.getImagePrincipale());
        projet.setTechnologiePrincipale(dto.getTechnologiePrincipale());
        projet.setTechnologies(dto.getTechnologies());
        projet.setCompetencesAcquises(dto.getCompetencesAcquises());
        projet.setEstActif(dto.getEstActif());
        projet.setOrdreAffichage(dto.getOrdreAffichage());
        projet.setDateCreation(dto.getDateCreation());
        projet.setDateModification(dto.getDateModification());
        
        return projet;
    }
}