package com.talentai.notificationservice.controller;

import com.talentai.notificationservice.dto.PreferenceNotificationDTO;
import com.talentai.notificationservice.dto.PreferenceNotificationUpdateDTO;
import com.talentai.notificationservice.service.PreferenceNotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/preferences-notification")
@RequiredArgsConstructor
public class PreferenceNotificationController {

    private final PreferenceNotificationService preferenceNotificationService;

    @GetMapping
    public ResponseEntity<List<PreferenceNotificationDTO>> getPreferences(
            @RequestHeader("X-User-Id") UUID utilisateurId) {
        return ResponseEntity.ok(preferenceNotificationService.getPreferences(utilisateurId));
    }

    @PutMapping
    public ResponseEntity<PreferenceNotificationDTO> mettreAJour(
            @RequestHeader("X-User-Id") UUID utilisateurId,
            @Valid @RequestBody PreferenceNotificationUpdateDTO dto) {
        return ResponseEntity.ok(preferenceNotificationService.mettreAJour(utilisateurId, dto));
    }
}
