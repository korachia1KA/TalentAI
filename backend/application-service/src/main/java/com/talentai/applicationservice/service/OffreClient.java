// src/main/java/com/talentai/applicationservice/service/OffreClient.java
package com.talentai.applicationservice.service;

import com.talentai.applicationservice.dto.OffreInfo;

import java.util.UUID;

public interface OffreClient {

    boolean offreExiste(UUID offreId);

    // ✅ Ajout du paramètre token
    boolean estProprietaire(UUID offreId, UUID recruteurId, String token);

    // ✅ Ajout du paramètre token
    OffreInfo getOffreById(UUID offreId, String token);
}