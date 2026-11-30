package com.talentai.file.dto;

import com.talentai.file.enums.StatutSecurite;
import com.talentai.file.enums.TypeFichier;
import java.time.LocalDateTime;
import java.util.UUID;

public record FichierResponseDTO(
        UUID id,
        String nomOriginal,
        String typeMime,
        Long tailleOctets,
        TypeFichier typeFichier,
        LocalDateTime dateTeleversement,
        UUID proprietaireId,
        StatutSecurite statutSecurite,
            // ✅ Nouveaux champs
     Boolean estPrincipal,
     Boolean estParDefaut,
        String url  // ✅ Ajout de l'URL d'accès public
) {}