package com.talentai.applicationservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GuideEntretienDTO {
    private List<String> questionsTechniques;
    private List<String> questionsComportementales;
    private List<String> pointsForts;
    private List<String> zonesOmbre;
}
