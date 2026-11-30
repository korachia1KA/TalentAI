package com.talentai.identity.service;

import com.talentai.identity.entity.RefreshToken;
import com.talentai.identity.entity.Utilisateur;
import com.talentai.identity.repository.RefreshTokenRepository;
import com.talentai.identity.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final UtilisateurRepository utilisateurRepository; // ← AJOUTER
    private final TokenGenerator tokenGenerator;

    @Value("${app.jwt.refresh-expiration:604800000}")
    private long refreshExpiration;

    @Transactional
    public RefreshToken createRefreshToken(Utilisateur user, String deviceInfo, String ipAddress) {
        // Révoquer tous les anciens tokens de cet utilisateur
        refreshTokenRepository.revokeAllUserTokens(user.getId());
        
        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setToken(tokenGenerator.generateToken());
        refreshToken.setUser(user);
        refreshToken.setExpiryDate(LocalDateTime.now().plusSeconds(refreshExpiration / 1000));
        refreshToken.setRevoked(false);
        refreshToken.setDeviceInfo(deviceInfo != null ? deviceInfo : "Unknown Device");
        refreshToken.setIpAddress(ipAddress != null ? ipAddress : "Unknown IP");
        refreshToken.setCreatedAt(LocalDateTime.now());
        
        RefreshToken saved = refreshTokenRepository.save(refreshToken);
        log.info("Nouveau refresh token créé pour: {}", user.getEmail());
        return saved;
    }

    @Transactional
    public Optional<RefreshToken> findByToken(String token) {
        return refreshTokenRepository.findByTokenAndRevokedFalse(token);
    }

    @Transactional
    public RefreshToken verifyExpiration(RefreshToken token) {
        if (token.getExpiryDate().isBefore(LocalDateTime.now())) {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
            log.warn("Refresh token expiré");
            throw new RuntimeException("Refresh token expiré");
        }
        log.info("Refresh token valide, expire le: {}", token.getExpiryDate());
        return token;
    }

    @Transactional
    public void revokeToken(String token) {
        refreshTokenRepository.findByToken(token).ifPresent(refreshToken -> {
            refreshToken.setRevoked(true);
            refreshTokenRepository.save(refreshToken);
            log.info("Refresh token révoqué: {}", token);
        });
    }

    @Transactional
    public void revokeAllUserTokens(UUID userId) {
        refreshTokenRepository.revokeAllUserTokens(userId);
        log.debug("Tous les refresh tokens révoqués pour l'utilisateur: {}", userId);
    }

    @Transactional
    public void deleteByUserId(UUID userId) {
        refreshTokenRepository.deleteByUserId(userId);
        log.debug("Refresh tokens supprimés pour l'utilisateur: {}", userId);
    }
}