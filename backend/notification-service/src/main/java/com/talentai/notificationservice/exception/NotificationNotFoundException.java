package com.talentai.notificationservice.exception;

import java.util.UUID;

public class NotificationNotFoundException extends RuntimeException {
    public NotificationNotFoundException(UUID id) {
        super("Aucune notification trouvee avec l'identifiant : " + id);
    }
}
