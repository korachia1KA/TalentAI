package com.talentai.offer.mapper;

import com.talentai.offer.dto.response.OffreVersionResponse;
import com.talentai.offer.entity.OffreVersion;
import org.springframework.stereotype.Component;

@Component
public class OffreVersionMapper {

    public OffreVersionResponse toResponse(OffreVersion version) {

        OffreVersionResponse response = new OffreVersionResponse();

        response.setId(version.getId());
        response.setNumeroVersion(version.getNumeroVersion());
        response.setTitreSnapshot(version.getTitreSnapshot());
        response.setDescriptionSnapshot(version.getDescriptionSnapshot());
        response.setDateModification(version.getDateModification());
        response.setModifiePar(version.getModifiePar());
        response.setRaisonModification(version.getRaisonModification());
        response.setSalaireMinSnapshot(version.getSalaireMinSnapshot());
        response.setSalaireMaxSnapshot(version.getSalaireMaxSnapshot());
        response.setSalaireDeviseSnapshot(version.getSalaireDeviseSnapshot());
        response.setSalairePeriodiciteSnapshot(version.getSalairePeriodiciteSnapshot());
        response.setSalaireNegociableSnapshot(version.getSalaireNegociableSnapshot());
        response.setDateExpirationSnapshot(version.getDateExpirationSnapshot());
        response.setUrgenteSnapshot(version.getUrgenteSnapshot());
        response.setNiveauExperienceSnapshot(version.getNiveauExperienceSnapshot());
        response.setNiveauEtudeSnapshot(version.getNiveauEtudeSnapshot());
        response.setTypeContratSnapshot(version.getTypeContratSnapshot());
        response.setModeTravailSnapshot(version.getModeTravailSnapshot());
        return response;
    }
}