package com.talentai.offer.dto.response;

import com.talentai.offer.entity.enums.NiveauMaitrise;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CompetenceRequiseResponse {
    private UUID id;
    private CompetenceResponse competence;
    private NiveauMaitrise niveauRequis;
    private Boolean obligatoire;
    private Integer poidsDansMatching;
}