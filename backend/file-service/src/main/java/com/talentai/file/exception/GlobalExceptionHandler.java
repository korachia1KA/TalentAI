package com.talentai.file.exception;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import java.time.LocalDateTime;
import java.util.Map;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(FichierIntrouvableException.class)
    public ResponseEntity<Map<String, Object>> handleIntrouvable(FichierIntrouvableException e) {
        return construire(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(TypeMimeNonAutoriseException.class)
    public ResponseEntity<Map<String, Object>> handleMime(TypeMimeNonAutoriseException e) {
        return construire(HttpStatus.UNSUPPORTED_MEDIA_TYPE, e.getMessage());
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleTaille(MaxUploadSizeExceededException e) {
        return construire(HttpStatus.PAYLOAD_TOO_LARGE, "Le fichier depasse 5 Mo");
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleArgument(IllegalArgumentException e) {
        return construire(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    @ExceptionHandler(StockageException.class)
    public ResponseEntity<Map<String, Object>> handleStockage(StockageException e) {
        return construire(HttpStatus.INTERNAL_SERVER_ERROR, e.getMessage());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleInattendue(Exception e) {
        log.error("Erreur inattendue dans file-service", e);
        return construire(HttpStatus.INTERNAL_SERVER_ERROR, e.getMessage());
    }

    private ResponseEntity<Map<String, Object>> construire(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(Map.of(
                "timestamp", LocalDateTime.now().toString(),
                "status", status.value(),
                "erreur", status.getReasonPhrase(),
                "message", message == null ? "" : message
        ));
    }
}
