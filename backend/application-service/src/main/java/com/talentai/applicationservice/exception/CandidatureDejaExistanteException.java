package com.talentai.applicationservice.exception;

import java.util.UUID;

public class CandidatureDejaExistanteException extends RuntimeException {
    public CandidatureDejaExistanteException(UUID candidatId, UUID offreId) {
        super("Le candidat " + candidatId + " a deja postule a l'offre " + offreId);
    }
}
