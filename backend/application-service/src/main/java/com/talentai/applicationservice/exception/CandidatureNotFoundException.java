package com.talentai.applicationservice.exception;

import java.util.UUID;

public class CandidatureNotFoundException extends RuntimeException {
    public CandidatureNotFoundException(UUID id) {
        super("Aucune candidature trouvee avec l'identifiant : " + id);
    }
}
