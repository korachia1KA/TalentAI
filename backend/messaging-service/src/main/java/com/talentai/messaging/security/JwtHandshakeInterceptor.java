package com.talentai.messaging.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;

import javax.crypto.SecretKey;
import java.security.Principal;
import java.util.Map;

@Component
@Slf4j
public class JwtHandshakeInterceptor implements HandshakeInterceptor {

    @Value("${app.jwt.secret}")
    private String secret;

    @Override
    public boolean beforeHandshake(ServerHttpRequest request, ServerHttpResponse response,
                                   WebSocketHandler wsHandler, Map<String, Object> attributes) {
        try {
            String query = request.getURI().getQuery();
            String token = null;

            if (query != null && query.contains("token=")) {
                for (String param : query.split("&")) {
                    if (param.startsWith("token=")) {
                        token = param.substring(6);
                        break;
                    }
                }
            }

            if (token == null) {
                log.warn("⚠️ Aucun token JWT dans la requête WebSocket");
                return false;
            }

            // ✅ Vérifier le token
            Claims claims = Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            String userId = claims.get("userId", String.class);
            String email = claims.getSubject();

            if (userId != null) {
                // ✅ Stocker l'utilisateur dans les attributs de session
                attributes.put("userId", userId);
                attributes.put("email", email);

                // ✅ Créer un Principal pour l'utilisateur
                Principal principal = new Principal() {
                    @Override
                    public String getName() {
                        return userId;
                    }
                };
                attributes.put("principal", principal);

                log.info("🔑 WebSocket authentifié pour userId: {}", userId);
                return true;
            }

        } catch (Exception e) {
            log.error("❌ Erreur d'authentification WebSocket: {}", e.getMessage());
        }
        return false;
    }

    @Override
    public void afterHandshake(ServerHttpRequest request, ServerHttpResponse response,
                               WebSocketHandler wsHandler, Exception exception) {
        // Rien à faire
    }

    private SecretKey getSigningKey() {
        byte[] keyBytes = java.util.Base64.getDecoder().decode(secret);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}