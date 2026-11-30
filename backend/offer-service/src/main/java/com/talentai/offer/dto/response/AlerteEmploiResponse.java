package com.talentai.offer.dto.response;

import com.talentai.offer.entity.enums.FrequenceAlerte;
import com.talentai.offer.entity.enums.TypeContrat;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AlerteEmploiResponse {

    private UUID id;
    private UUID candidatId;
    private String motsClesRecherches;

    private VilleResponse ville;      // DTO VilleResponse existant
    private SecteurActiviteResponse secteur; // DTO SecteurActiviteResponse existant

    private TypeContrat typeContrat;
    private FrequenceAlerte frequence;
    private Boolean actif;
    private LocalDateTime derniereNotification;
}