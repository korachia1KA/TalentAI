package com.talentai.offer.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SecteurActiviteResponse {

    private UUID id;

    private String nom;

    private String description;

    private Boolean actif;

    private Boolean validee;
}