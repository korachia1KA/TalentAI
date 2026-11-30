package com.talentai.applicationservice.exception;

import com.talentai.applicationservice.entity.StatutCandidature;

public class TransitionStatutInvalideException extends RuntimeException {
    public TransitionStatutInvalideException(StatutCandidature actuel, StatutCandidature cible) {
        super("Impossible de passer du statut " + actuel + " au statut " + cible
                + ". Transitions autorisees depuis " + actuel + " : " + actuel.transitionsAutorisees());
    }
}
