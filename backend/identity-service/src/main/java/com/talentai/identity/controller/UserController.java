package com.talentai.identity.controller;

import com.talentai.identity.dto.UserStatusRequest;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.service.IdentityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.talentai.identity.dto.UserDTO;
import com.talentai.identity.service.UserManagementService;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final IdentityService identityService;
    private final UserManagementService userManagementService;

    @PatchMapping("/{id}/status")
    public ResponseEntity<Utilisateur> updateStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UserStatusRequest request
    ) {
        Utilisateur updatedUser = identityService.updateStatus(id, request.getEstActif());
        return ResponseEntity.ok(updatedUser);
    }
    @GetMapping("/{id}")
public ResponseEntity<UserDTO> getUserById(@PathVariable UUID id) {
    return ResponseEntity.ok(userManagementService.getUserById(id));
}
}
