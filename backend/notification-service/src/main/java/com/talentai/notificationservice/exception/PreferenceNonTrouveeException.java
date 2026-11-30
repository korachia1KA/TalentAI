package com.talentai.notificationservice.exception;

import java.util.UUID;

public class PreferenceNonTrouveeException extends RuntimeException {
    public PreferenceNonTrouveeException(UUID utilisateurId) {
        super("Aucune preference de notification trouvee pour l'utilisateur : " + utilisateurId);
    }
}
