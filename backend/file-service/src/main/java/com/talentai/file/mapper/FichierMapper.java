package com.talentai.file.mapper;

import com.talentai.file.dto.FichierResponseDTO;
import com.talentai.file.entity.Fichier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class FichierMapper {

    @Value("${server.base-url:http://localhost:8084}")
    private String baseUrl;

    public FichierResponseDTO toResponseDTO(Fichier f) {
        // Calcul de l'URL
        String url = f.getFileUrl() != null
                ? f.getFileUrl()
                : baseUrl + "/api/v1/fichiers/" + f.getId();

        return new FichierResponseDTO(
                f.getId(),
                f.getNomOriginal(),
                f.getTypeMime(),
                f.getTailleOctets(),
                f.getTypeFichier(),
                f.getDateTeleversement(),
                f.getProprietaireId(),
                f.getAudit() != null ? f.getAudit().getStatut() : null,
                // ✅ ORDRE CORRIGÉ : D'abord les Boolean, ensuite l'URL
                f.getEstPrincipal() != null && f.getEstPrincipal(),
                f.getEstParDefaut() != null && f.getEstParDefaut(),
                url
        );
    }
}