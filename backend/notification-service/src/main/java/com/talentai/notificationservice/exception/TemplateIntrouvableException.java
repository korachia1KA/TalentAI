package com.talentai.notificationservice.exception;

import com.talentai.notificationservice.entity.TypeNotification;

public class TemplateIntrouvableException extends RuntimeException {
    public TemplateIntrouvableException(TypeNotification type) {
        super("Aucun template actif trouve pour le type de notification : " + type);
    }
}
