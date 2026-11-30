package com.talentai.identity.entity;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Adresse {
    private String rue;

    private String ville;

    private String codePostal;

    private String pays;

    private Double latitude;

    private Double longitude;
}
