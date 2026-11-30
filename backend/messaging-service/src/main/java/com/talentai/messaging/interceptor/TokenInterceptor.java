package com.talentai.messaging.interceptor;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
@Slf4j
public class TokenInterceptor implements HandlerInterceptor {

    private static final ThreadLocal<String> currentToken = new ThreadLocal<>();

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String authHeader = request.getHeader("Authorization");
        log.debug("📥 Intercepteur - Header Authorization: {}", authHeader != null ? "Présent" : "Absent");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            currentToken.set(token);
            log.info("🔑 Token JWT intercepté et stocké");
        } else {
            log.warn("⚠️ Aucun token JWT dans la requête");
            // En développement, on peut utiliser un token de test
            // currentToken.set("eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiQ0FORElEQVQiLCJ1c2VySWQiOiI1MmYxMzE3ZC03OTFlLTRmN2YtYTBjMC1hNDQ4MzIwNzZkZDIiLCJub20iOiJuamp2Zm52ZnYiLCJwcmVub20iOiJiYmhiaCIsInN1YiI6Im5pZmFkem9rYWthQGdtYWlsLmNvbSIsImlhdCI6MTc4NzI3ODk0MywiZXhwIjoxNzg3MzY1MzQzfQ.CRyJ8yQ2HtGienpa1PQQgO2C6Hj1mdRzIqkd3LhMMPo");
        }
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        currentToken.remove();
    }

    public static String getCurrentToken() {
        return currentToken.get();
    }
}