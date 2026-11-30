package com.talentai.notificationservice.exception;

import java.util.UUID;

public class PlageSilenceNotFoundException extends RuntimeException {
    
    public PlageSilenceNotFoundException(UUID id) {
        super("Plage de silence non trouvée avec l'ID: " + id);
    }
}