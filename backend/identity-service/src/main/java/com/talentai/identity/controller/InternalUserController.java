package com.talentai.identity.controller;

import com.talentai.identity.dto.UserDTO;
import com.talentai.identity.dto.UserInfoDTO;
import com.talentai.identity.service.UserManagementService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/users/internal")
@RequiredArgsConstructor
@Slf4j
public class InternalUserController {

    private final UserManagementService userManagementService;

    @GetMapping("/{userId}")
    public ResponseEntity<UserInfoDTO> getUserInfo(@PathVariable UUID userId) {
        log.info("🔍 Appel interne - Récupération de l'utilisateur: {}", userId);
        try {
            UserDTO user = userManagementService.getUserById(userId);
            return ResponseEntity.ok(convertToUserInfoDTO(user));
        } catch (Exception e) {
            log.error("❌ Utilisateur non trouvé: {}", userId);
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/batch")
    public ResponseEntity<List<UserInfoDTO>> getUsersInfo(@RequestBody List<UUID> userIds) {
        log.info("🔍 Appel interne - Récupération de {} utilisateurs", userIds.size());

        List<UserInfoDTO> users = userIds.stream()
                .map(id -> {
                    try {
                        return convertToUserInfoDTO(userManagementService.getUserById(id));
                    } catch (Exception e) {
                        log.warn("⚠️ Utilisateur non trouvé: {}", id);
                        return null;
                    }
                })
                .filter(java.util.Objects::nonNull)
                .collect(Collectors.toList());

        return ResponseEntity.ok(users);
    }

    private UserInfoDTO convertToUserInfoDTO(UserDTO user) {
        if (user == null) return null;
        return UserInfoDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .nom(user.getNom())
                .prenom(user.getPrenom())
                .photoProfilUrl(user.getPhotoProfilUrl())
                .photoProfilFileId(user.getPhotoProfilFileId())
                .role(user.getRole() != null ? user.getRole().name() : null)
                .telephone(user.getTelephone())
                .estActif(user.getEstActif())
                .build();
    }
}