package com.talentai.notificationservice.exception;

public class EnvoiEmailException extends RuntimeException {
    public EnvoiEmailException(String destinataire, Throwable cause) {
        super("Echec de l'envoi de l'email vers " + destinataire, cause);
    }
}
