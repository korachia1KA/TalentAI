// UserFilterDTO.java
package com.talentai.identity.dto;

import com.talentai.identity.entity.enums.Role;
import com.talentai.identity.entity.enums.StatutCompte;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserFilterDTO {
    private String search;          // Recherche par email, nom, prénom
    private Role role;
    private StatutCompte statut;
    private Boolean estActif;
    private String entrepriseNom;   // Pour les recruteurs
    private Integer page;
    private Integer size;
    private String sortBy;
    private String sortDirection;
}