package com.talentai.applicationservice.exception;

import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.List;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(CandidatureNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(CandidatureNotFoundException ex, HttpServletRequest request) {
        return construireReponse(HttpStatus.NOT_FOUND, "Candidature introuvable", ex.getMessage(), request, null);
    }

    @ExceptionHandler(CandidatureDejaExistanteException.class)
    public ResponseEntity<ErrorResponse> handleDejaExistante(CandidatureDejaExistanteException ex, HttpServletRequest request) {
        return construireReponse(HttpStatus.CONFLICT, "Candidature deja existante", ex.getMessage(), request, null);
    }

    @ExceptionHandler(TransitionStatutInvalideException.class)
    public ResponseEntity<ErrorResponse> handleTransitionInvalide(TransitionStatutInvalideException ex, HttpServletRequest request) {
        return construireReponse(HttpStatus.BAD_REQUEST, "Transition de statut invalide", ex.getMessage(), request, null);
    }

    @ExceptionHandler(AccesNonAutoriseException.class)
    public ResponseEntity<ErrorResponse> handleAccesNonAutorise(AccesNonAutoriseException ex, HttpServletRequest request) {
        return construireReponse(HttpStatus.FORBIDDEN, "Acces non autorise", ex.getMessage(), request, null);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex, HttpServletRequest request) {
        List<String> details = ex.getBindingResult().getFieldErrors().stream()
                .map(err -> err.getField() + " : " + err.getDefaultMessage())
                .toList();
        return construireReponse(HttpStatus.BAD_REQUEST, "Erreur de validation",
                "Un ou plusieurs champs sont invalides", request, details);
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<ErrorResponse> handleIllegalState(IllegalStateException ex, HttpServletRequest request) {
        return construireReponse(HttpStatus.BAD_REQUEST, "Operation invalide", ex.getMessage(), request, null);
    }

    // ✅ UN SEUL handler générique
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenerique(Exception ex, HttpServletRequest request) {
        log.error("❌ Erreur inattendue sur {}: {}", request.getRequestURI(), ex.getMessage(), ex);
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