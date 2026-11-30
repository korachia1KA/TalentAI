package com.talentai.dashboard.init;

import com.talentai.dashboard.service.DashboardStatService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
@Slf4j
public class DashboardInitializer implements CommandLineRunner {

    private final DashboardStatService statService;
    private final RestTemplate restTemplate;

    private static final String IDENTITY_STATS_URL = "http://localhost:8081/api/v1/admin/users/stats";
    private static final String OFFER_LIST_URL = "http://localhost:8082/api/v1/offer/offres";
    private static final String CANDIDATURE_LIST_URL = "http://localhost:8083/api/v1/candidatures";

    // Token stocké en mémoire
    private static String cachedToken = null;

    public static void setToken(String token) {
        cachedToken = token;
        log.info("✅ Token mis en cache");
    }

    private String getToken() {
        return cachedToken;
    }

    @Override
    public void run(String... args) {
        log.info("🔄 Dashboard Initializer démarré (en attente du token)");
    }

    public void initializeWithToken(String token) {
        if (token == null || token.isEmpty()) {
            log.error("❌ Token invalide");
            return;
        }

        cachedToken = token;
        log.info("🔄 Initialisation des compteurs du dashboard...");

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Void> entity = new HttpEntity<>(headers);

        try {
            // 1. STATS UTILISATEURS
            ResponseEntity<Map<String, Object>> userStatsResponse = restTemplate.exchange(
                IDENTITY_STATS_URL,
                HttpMethod.GET,
                entity,
                new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            Map<String, Object> userStats = userStatsResponse.getBody();
            if (userStats != null) {
                long totalUsers = ((Number) userStats.getOrDefault("totalUsers", 0)).longValue();
                long activeUsers = ((Number) userStats.getOrDefault("activeUsers", 0)).longValue();
                long candidats = ((Number) userStats.getOrDefault("candidats", 0)).longValue();
                long recruteurs = ((Number) userStats.getOrDefault("recruteurs", 0)).longValue();
                
                statService.setStat("total_users", totalUsers);
                statService.setStat("active_users", activeUsers);
                statService.setStat("inactive_users", totalUsers - activeUsers);
                statService.setStat("users_candidat", candidats);
                statService.setStat("users_recruteur", recruteurs);
                log.info("✅ Stats utilisateurs: total={}, actifs={}, candidats={}, recruteurs={}",
                        totalUsers, activeUsers, candidats, recruteurs);
            }

            // 2. OFFRES
            ResponseEntity<List<Map<String, Object>>> offerResponse = restTemplate.exchange(
                OFFER_LIST_URL,
                HttpMethod.GET,
                entity,
                new ParameterizedTypeReference<List<Map<String, Object>>>() {}
            );
            List<Map<String, Object>> offres = offerResponse.getBody();
            if (offres != null) {
                long totalOffres = offres.size();
                long activeOffres = offres.stream()
                        .filter(o -> "ACTIVE".equals(o.get("statut")))
                        .count();
                statService.setStat("total_offers", totalOffres);
                statService.setStat("active_offers", activeOffres);
                log.info("✅ Offres: total={}, actives={}", totalOffres, activeOffres);

                Map<String, Long> offresParMois = offres.stream()
                    .filter(o -> o.get("dateCreation") != null)
                    .collect(Collectors.groupingBy(
                        o -> {
                            String date = o.get("dateCreation").toString();
                            return date.substring(0, 7);
                        },
                        Collectors.counting()
                    ));

                for (int i = 5; i >= 0; i--) {
                    YearMonth ym = YearMonth.now().minusMonths(i);
                    String monthKey = ym.toString();
                    statService.setStat("offres_" + monthKey, offresParMois.getOrDefault(monthKey, 0L));
                }
                log.info("✅ Tendances offres chargées");
            }

            // 3. CANDIDATURES
            ResponseEntity<List<Map<String, Object>>> candidatureResponse = restTemplate.exchange(
                CANDIDATURE_LIST_URL,
                HttpMethod.GET,
                entity,
                new ParameterizedTypeReference<List<Map<String, Object>>>() {}
            );
            List<Map<String, Object>> candidatures = candidatureResponse.getBody();
            if (candidatures != null) {
                long totalCandidatures = candidatures.size();
                long acceptees = candidatures.stream()
                        .filter(c -> "ACCEPTE".equals(c.get("statut")))
                        .count();
                long enAttente = candidatures.stream()
                        .filter(c -> "EN_ATTENTE".equals(c.get("statut")))
                        .count();
                long entretien = candidatures.stream()
                        .filter(c -> "ENTRETIEN".equals(c.get("statut")))
                        .count();
                long refusees = candidatures.stream()
                        .filter(c -> "REFUSE".equals(c.get("statut")))
                        .count();
                statService.setStat("total_candidatures", totalCandidatures);
                statService.setStat("candidatures_acceptees", acceptees);
                statService.setStat("candidatures_en_attente", enAttente);
                statService.setStat("candidatures_entretien", entretien);
                statService.setStat("candidatures_refusees", refusees);
                log.info("✅ Candidatures: total={}, acceptées={}, en attente={}, entretien={}, refusées={}",
                        totalCandidatures, acceptees, enAttente, entretien, refusees);

                Map<String, Long> candidaturesParMois = candidatures.stream()
                    .filter(c -> c.get("dateSoumission") != null)
                    .collect(Collectors.groupingBy(
                        c -> {
                            String date = c.get("dateSoumission").toString();
                            return date.substring(0, 7);
                        },
                        Collectors.counting()
                    ));

                for (int i = 5; i >= 0; i--) {
                    YearMonth ym = YearMonth.now().minusMonths(i);
                    String monthKey = ym.toString();
                    statService.setStat("candidatures_" + monthKey, candidaturesParMois.getOrDefault(monthKey, 0L));
                }
                log.info("✅ Tendances candidatures chargées");
            }

            log.info("✅ Initialisation terminée !");

        } catch (Exception e) {
            log.error("❌ Erreur: {}", e.getMessage());
        }
    }
}