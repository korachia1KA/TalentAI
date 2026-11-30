package com.talentai.identity.service;

import com.talentai.identity.dto.LoginRequest;
import com.talentai.identity.dto.LoginResponse;
import com.talentai.identity.dto.RegisterRequest;
import com.talentai.identity.entity.Utilisateur;

import java.util.UUID;

public interface IdentityService {
    Utilisateur register(RegisterRequest request);
    LoginResponse login(LoginRequest request);
    Utilisateur updateStatus(UUID id, Boolean estActif);
    void verifierEmail(String token);
    void renvoyerEmailVerification(String email);
    void updateLastLogin(UUID userId);
    void requestPasswordReset(String email);
    void resetPassword(String token, String newPassword);
}