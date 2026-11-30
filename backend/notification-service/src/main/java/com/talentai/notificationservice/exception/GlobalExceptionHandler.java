package com.talentai.notificationservice.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(NotificationNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(NotificationNotFoundException ex,
                                                          HttpServletRequest request) {
        return construireReponse(HttpStatus.NOT_FOUND, "Notification introuvable", ex.getMessage(), request, null);
    }

    @ExceptionHandler(TemplateIntrouvableException.class)
    public ResponseEntity<ErrorResponse> handleTemplateIntrouvable(TemplateIntrouvableException ex,
                                                                     HttpServletRequest request) {
        return construireReponse(HttpStatus.UNPROCESSABLE_ENTITY, "Template introuvable", ex.getMessage(), request, null);
    }

    @ExceptionHandler(PreferenceNonTrouveeException.class)
    public ResponseEntity<ErrorResponse> handlePreferenceNonTrouvee(PreferenceNonTrouveeException ex,
                                                                      HttpServletRequest request) {
        return construireReponse(HttpStatus.NOT_FOUND, "Preference introuvable", ex.getMessage(), request, null);
    }

    @ExceptionHandler(PlageSilenceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handlePlageSilenceNotFound(PlageSilenceNotFoundException ex,
                                                                      HttpServletRequest request) {
        return construireReponse(HttpStatus.NOT_FOUND, "Plage de silence introuvable", ex.getMessage(), request, null);
    }

    @ExceptionHandler(EnvoiEmailException.class)
    public ResponseEntity<ErrorResponse> handleEnvoiEmail(EnvoiEmailException ex,
                                                            HttpServletRequest request) {
        return construireReponse(HttpStatus.BAD_GATEWAY, "Echec d'envoi", ex.getMessage(), request, null);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex,
                                                            HttpServletRequest request) {
        List<String> details = ex.getBindingResult().getFieldErrors().stream()
                .map(err -> err.getField() + " : " + err.getDefaultMessage())
                .toList();
        return construireReponse(HttpStatus.BAD_REQUEST, "Erreur de validation",
                "Un ou plusieurs champs sont invalides", request, details);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenerique(Exception ex, HttpServletRequest request) {
        return construireReponse(HttpStatus.INTERNAL_SERVER_ERROR, "Erreur interne",
                "Une erreur inattendue s'est produite", request, null);
    }

    private ResponseEntity<ErrorResponse> construireReponse(HttpStatus status, String erreur, String message,
                                                              HttpServletRequest request, List<String> details) {
        ErrorResponse body = ErrorResponse.builder()
                .timestamp(LocalDateTime.now())
                .status(status.value())
                .erreur(erreur)
                .message(message)
                .chemin(request.getRequestURI())
                .details(details)
                .build();
        return ResponseEntity.status(status).body(body);
    }
}
