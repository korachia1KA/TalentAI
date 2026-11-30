package com.talentai.ai.analysis.filter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;
import jakarta.annotation.PostConstruct;
import java.util.List;
import java.util.regex.Pattern;

@Component
@Slf4j
public class JwtAuthenticationFilter implements GlobalFilter, Ordered {

    @Value("${jwt.secret}")
    private String jwtSecret;

    private SecretKey signingKey;

    // ✅ Routes publiques exactes (sans paramètre variable)
    private static final List<String> PUBLIC_ROUTES = List.of(
            "/api/v1/auth/login",
            "/api/v1/auth/register",
            "/api/v1/auth/refresh-token",
            "/api/v1/auth/forgot-password",
            "/api/v1/auth/reset-password",
            "/api/v1/auth/verify-email",
            "/api/v1/auth/resend-verification"
    );

    // ✅ Routes publiques avec pattern (pour les fichiers)
    private static final List<Pattern> PUBLIC_PATTERNS = List.of(
            Pattern.compile("^/api/v1/fichiers/serve/.*$"),
            Pattern.compile("^/api/v1/fichiers/serve/.*\\.[a-zA-Z0-9]+$"),
            Pattern.compile("^/api/v1/fichiers/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/principal$"),
            Pattern.compile("^/api/v1/fichiers/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/par-defaut$")
    );

    // ✅ Préfixes publics (routes commençant par ces chemins)
    private static final String PUBLIC_PREFIX = "/api/v1/fichiers/serve/";
    private static final String PUBLIC_PREFIX_INTERNAL = "/api/v1/users/internal/";  // ✅ AJOUT

    @PostConstruct
    public void init() {
        log.info("🔑 Clé JWT initialisée pour API Gateway");
        try {
            byte[] keyBytes = Decoders.BASE64.decode(jwtSecret);
            this.signingKey = Keys.hmacShaKeyFor(keyBytes);
            log.info("✅ Clé JWT initialisée avec succès");
        } catch (Exception e) {
            log.warn("⚠️ Échec de décodage Base64, utilisation de la clé brute");
            this.signingKey = Keys.hmacShaKeyFor(jwtSecret.getBytes());
        }
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();

        log.debug("🔍 Vérification route: {}", path);

        // ✅ Vérifier si la route est publique
        if (estRoutePublique(path)) {
            log.debug("✅ Route publique: {}", path);
            return chain.filter(exchange);
        }

        // ✅ Récupérer le token
        String authHeader = request.getHeaders().getFirst("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            log.warn("❌ Token manquant pour: {}", path);
            return rejeter(exchange, "Jeton d'authentification manquant");
        }

        String token = authHeader.substring(7);

        try {
            // ✅ Valider le token
            Claims claims = Jwts.parser()
                    .verifyWith(signingKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            String userId = claims.get("userId", String.class);
            String role = claims.get("role", String.class);
            String email = claims.getSubject();

            log.info("✅ Token valide - UserId: {}, Email: {}, Role: {}", userId, email, role);

            // ✅ Ajouter les informations dans les headers
            ServerHttpRequest modifiedRequest = request.mutate()
                    .header("X-User-Id", userId)
                    .header("X-User-Email", email)
                    .header("X-User-Role", role != null ? role : "USER")
                    .build();

            return chain.filter(exchange.mutate().request(modifiedRequest).build());

        } catch (Exception e) {
            log.warn("❌ Erreur JWT: {}", e.getMessage());
            return rejeter(exchange, "Jeton invalide");
        }
    }

    private boolean estRoutePublique(String path) {
        // ✅ Vérifier les routes exactes
        if (PUBLIC_ROUTES.contains(path)) {
            return true;
        }

        // ✅ Vérifier les préfixes publics
        if (path.startsWith(PUBLIC_PREFIX)) {
            return true;
        }
        if (path.startsWith(PUBLIC_PREFIX_INTERNAL)) {
            return true;
        }

        // ✅ Vérifier les patterns
        for (Pattern pattern : PUBLIC_PATTERNS) {
            if (pattern.matcher(path).matches()) {
                return true;
            }
        }

        return false;
    }

    private Mono<Void> rejeter(ServerWebExchange exchange, String message) {
        exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
        exchange.getResponse().getHeaders().add("Content-Type", "application/json");
        String body = "{\"erreur\": \"Non autorisé\", \"message\": \"" + message + "\"}";
        return exchange.getResponse().writeWith(
                Mono.just(exchange.getResponse().bufferFactory().wrap(body.getBytes())));
    }

    @Override
    public int getOrder() {
        return -1;
    }
}