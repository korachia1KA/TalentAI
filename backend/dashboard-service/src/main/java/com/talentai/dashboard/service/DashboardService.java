package com.talentai.dashboard.service;

import com.talentai.dashboard.dto.*;
import com.talentai.dashboard.entity.*;
import com.talentai.dashboard.repository.RapportStatistiqueRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardService {

    private final RapportStatistiqueRepository rapportRepository;
    private final DashboardStatService statService;
    private final RestTemplate restTemplate;

    private static final String OFFER_LIST_URL = "http://localhost:8082/api/v1/offer/offres";
    private static final String CANDIDATURE_LIST_URL = "http://localhost:8083/api/v1/candidatures";
    private static final String FAVORIS_LIST_URL = "http://localhost:8082/api/v1/offer/favoris/candidat/";

    private static final DateTimeFormatter MONTH_FORMATTER = DateTimeFormatter.ofPattern("MMMM yyyy", Locale.ENGLISH);

    // ========== CRUD ==========
    public List<RapportStatistique> getAllReports() {
        return rapportRepository.findAll();
    }

    public RapportStatistique getReportById(UUID id) {
        return rapportRepository.findById(id).orElse(null);
    }

    public RapportStatistique saveReport(RapportStatistique rapport) {
        return rapportRepository.save(rapport);
    }

    public RapportStatistique updateReport(UUID id, RapportStatistique report) {
        RapportStatistique existing = rapportRepository.findById(id).orElse(null);
        if (existing != null) {
            existing.setDateGeneration(report.getDateGeneration());
            existing.setTypePeriode(report.getTypePeriode());
            existing.setIndicateurPerformance(report.getIndicateurPerformance());
            existing.setDemographieUtilisateur(report.getDemographieUtilisateur());
            return rapportRepository.save(existing);
        }
        return null;
    }

    public void deleteReport(UUID id) {
        rapportRepository.deleteById(id);
    }

    // ========== ADMIN DASHBOARD ==========
    public DashboardDTO getAdminDashboard() {
        log.info("📊 Génération Dashboard Admin (global)");

        StatutsDTO statuts = StatutsDTO.builder()
                .totalUtilisateurs(statService.getStat("total_users"))
                .totalCandidats(statService.getStat("users_candidat"))
                .totalRecruteurs(statService.getStat("users_recruteur"))
                .totalOffres(statService.getStat("total_offers"))
                .totalCandidatures(statService.getStat("total_candidatures"))
                .totalOffresActives(statService.getStat("active_offers"))
                .comptesActifs(statService.getStat("active_users"))
                .comptesInactifs(statService.getStat("inactive_users"))
                .totalRecrutementsFinalises(statService.getStat("candidatures_acceptees"))
                .build();

        return DashboardDTO.builder()
                .statuts(statuts)
                .tendances(getTendancesGlobales())
                .activites(getActivites())
                .resume(getResumeGlobal())
                .dateGeneration(LocalDateTime.now())
                .build();
    }

    // ========== ADMIN DASHBOARD AVEC PÉRIODE ==========
    public DashboardDTO getAdminDashboard(PeriodeRapport periode) {
        log.info("📊 Génération Dashboard Admin avec période: {}", periode);

        StatutsDTO statuts = StatutsDTO.builder()
                .totalUtilisateurs(statService.getStat("total_users"))
                .totalCandidats(statService.getStat("users_candidat"))
                .totalRecruteurs(statService.getStat("users_recruteur"))
                .totalOffres(statService.getStat("total_offers"))
                .totalCandidatures(statService.getStat("total_candidatures"))
                .totalOffresActives(statService.getStat("active_offers"))
                .comptesActifs(statService.getStat("active_users"))
                .comptesInactifs(statService.getStat("inactive_users"))
                .totalRecrutementsFinalises(statService.getStat("candidatures_acceptees"))
                .build();

        return DashboardDTO.builder()
                .statuts(statuts)
                .tendances(getTendancesParPeriode(periode))
                .activites(getActivites())
                .resume(getResumeGlobal())
                .dateGeneration(LocalDateTime.now())
                .build();
    }

    // ========== RECRUTEUR DASHBOARD ==========
    public DashboardDTO getRecruteurDashboard(UUID recruteurId, String token) {
        log.info("📊 Génération Dashboard Recruteur: {}", recruteurId);

        try {
            List<Map<String, Object>> offres = getOffresByRecruteur(recruteurId, token);
            long totalOffres = offres.size();
            long offresActives = offres.stream()
                    .filter(o -> "ACTIVE".equals(o.get("statut")))
                    .count();
            long offresExpirees = offres.stream()
                    .filter(o -> "EXPIREE".equals(o.get("statut")))
                    .count();

            List<Map<String, Object>> candidatures = getCandidaturesByOffres(offres, token);
            long totalCandidatures = candidatures.size();
            long enAttente = candidatures.stream()
                    .filter(c -> "EN_ATTENTE".equals(c.get("statut")))
                    .count();
            long entretien = candidatures.stream()
                    .filter(c -> "ENTRETIEN".equals(c.get("statut")))
                    .count();
            long acceptees = candidatures.stream()
                    .filter(c -> "ACCEPTE".equals(c.get("statut")))
                    .count();
            long refusees = candidatures.stream()
                    .filter(c -> "REFUSE".equals(c.get("statut")))
                    .count();

            StatutsDTO statuts = StatutsDTO.builder()
                    .mesOffres(totalOffres)
                    .mesOffresActives(offresActives)
                    .mesOffresExpirees(offresExpirees)
                    .mesCandidaturesRecues(totalCandidatures)
                    .mesCandidaturesEnAttente(enAttente)
                    .mesCandidaturesEntretien(entretien)
                    .mesCandidaturesAcceptees(acceptees)
                    .mesCandidaturesRefusees(refusees)
                    .build();

            return DashboardDTO.builder()
                    .statuts(statuts)
                    .tendances(getTendancesRecruteur(offres, candidatures))
                    .activites(getActivitesRecruteur(candidatures))
                    .resume(ResumeDTO.builder()
                            .tauxConversion(calculerTaux(acceptees, totalCandidatures))
                            .tauxAcceptation(calculerTaux(acceptees, totalCandidatures))
                            .croissanceMensuelle(calculerCroissanceMensuelle())
                            .joursMoyenRecrutement(calculerJoursMoyenRecrutement(candidatures))
                            .build())
                    .dateGeneration(LocalDateTime.now())
                    .build();

        } catch (Exception e) {
            log.error("❌ Erreur dashboard recruteur: {}", e.getMessage());
            return getDefaultDashboard();
        }
    }

    // ========== CANDIDAT DASHBOARD ==========
    public DashboardDTO getCandidatDashboard(UUID candidatId, String token) {
        log.info("📊 Génération Dashboard Candidat: {}", candidatId);

        try {
            List<Map<String, Object>> candidatures = getCandidaturesByCandidat(candidatId, token);
            long totalCandidatures = candidatures.size();
            long enAttente = candidatures.stream()
                    .filter(c -> "EN_ATTENTE".equals(c.get("statut")))
                    .count();
            long entretien = candidatures.stream()
                    .filter(c -> "ENTRETIEN".equals(c.get("statut")))
                    .count();
            long acceptees = candidatures.stream()
                    .filter(c -> "ACCEPTE".equals(c.get("statut")))
                    .count();
            long refusees = candidatures.stream()
                    .filter(c -> "REFUSE".equals(c.get("statut")))
                    .count();

            long favoris = getFavorisCount(candidatId, token);

            StatutsDTO statuts = StatutsDTO.builder()
                    .mesCandidatures(totalCandidatures)
                    .mesCandidaturesEnAttente(enAttente)
                    .mesCandidaturesEntretien(entretien)
                    .mesCandidaturesAcceptees(acceptees)
                    .mesCandidaturesRefusees(refusees)
                    .mesFavoris(favoris)
                    .build();

            return DashboardDTO.builder()
                    .statuts(statuts)
                    .tendances(getTendancesCandidat(candidatures))
                    .activites(getActivitesCandidat(candidatures))
                    .resume(ResumeDTO.builder()
                            .tauxConversion(calculerTaux(acceptees, totalCandidatures))
                            .tauxAcceptation(calculerTaux(acceptees, totalCandidatures))
                            .joursMoyenRecrutement(calculerJoursMoyenRecrutement(candidatures))
                            .build())
                    .dateGeneration(LocalDateTime.now())
                    .build();

        } catch (Exception e) {
            log.error("❌ Erreur dashboard candidat: {}", e.getMessage());
            return getDefaultDashboard();
        }
    }

    // ========== TENDANCES PAR PÉRIODE ==========
    private List<TendanceDTO> getTendancesParPeriode(PeriodeRapport periode) {
        log.info("📊 Génération des tendances pour la période: {}", periode);

        List<TendanceDTO> tendances = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();

        List<Map<String, Object>> allOffres = getAllOffres();
        List<Map<String, Object>> allCandidatures = getAllCandidatures();

        switch (periode) {
            case QUOTIDIEN:
                for (int i = 23; i >= 0; i--) {
                    LocalDateTime hourStart = now.minusHours(i);
                    LocalDateTime hourEnd = hourStart.plusHours(1);
                    String label = hourStart.format(DateTimeFormatter.ofPattern("HH:00"));
                    tendances.add(TendanceDTO.builder()
                            .mois(label)
                            .nbCandidatures(countCandidaturesBetween(allCandidatures, hourStart, hourEnd))
                            .nbOffres(countOffresBetween(allOffres, hourStart, hourEnd))
                            .nbRecrutements(countRecrutementsBetween(allCandidatures, hourStart, hourEnd))
                            .build());
                }
                break;

            case HEBDOMADAIRE:
                for (int i = 6; i >= 0; i--) {
                    LocalDateTime dayStart = now.minusDays(i).withHour(0).withMinute(0).withSecond(0);
                    LocalDateTime dayEnd = dayStart.plusDays(1);
                    String label = dayStart.format(DateTimeFormatter.ofPattern("EEEE d", Locale.FRENCH));
                    tendances.add(TendanceDTO.builder()
                            .mois(label)
                            .nbCandidatures(countCandidaturesBetween(allCandidatures, dayStart, dayEnd))
                            .nbOffres(countOffresBetween(allOffres, dayStart, dayEnd))
                            .nbRecrutements(countRecrutementsBetween(allCandidatures, dayStart, dayEnd))
                            .build());
                }
                break;

            case MENSUEL:
                for (int i = 29; i >= 0; i--) {
                    LocalDateTime dayStart = now.minusDays(i).withHour(0).withMinute(0).withSecond(0);
                    LocalDateTime dayEnd = dayStart.plusDays(1);
                    String label = dayStart.format(DateTimeFormatter.ofPattern("dd/MM"));
                    tendances.add(TendanceDTO.builder()
                            .mois(label)
                            .nbCandidatures(countCandidaturesBetween(allCandidatures, dayStart, dayEnd))
                            .nbOffres(countOffresBetween(allOffres, dayStart, dayEnd))
                            .nbRecrutements(countRecrutementsBetween(allCandidatures, dayStart, dayEnd))
                            .build());
                }
                break;

            case GLOBAL:
            default:
                return getTendancesGlobales();
        }

        return tendances;
    }

    // ========== MÉTHODES DE COMPTAGE ==========
    private long countCandidaturesBetween(List<Map<String, Object>> candidatures, LocalDateTime debut, LocalDateTime fin) {
        return candidatures.stream()
                .filter(c -> {
                    Object dateObj = c.get("dateSoumission");
                    if (dateObj == null) return false;
                    LocalDateTime date = parseDate(dateObj);
                    return date != null && !date.isBefore(debut) && date.isBefore(fin);
                })
                .count();
    }

    private long countOffresBetween(List<Map<String, Object>> offres, LocalDateTime debut, LocalDateTime fin) {
        return offres.stream()
                .filter(o -> {
                    Object dateObj = o.get("dateCreation");
                    if (dateObj == null) return false;
                    LocalDateTime date = parseDate(dateObj);
                    return date != null && !date.isBefore(debut) && date.isBefore(fin);
                })
                .count();
    }

    private long countRecrutementsBetween(List<Map<String, Object>> candidatures, LocalDateTime debut, LocalDateTime fin) {
        return candidatures.stream()
                .filter(c -> "ACCEPTE".equals(c.get("statut")))
                .filter(c -> {
                    Object dateObj = c.get("dateModification");
                    if (dateObj == null) {
                        dateObj = c.get("dateDerniereModification");
                    }
                    if (dateObj == null) {
                        dateObj = c.get("dateSoumission");
                    }
                    if (dateObj == null) return false;
                    LocalDateTime date = parseDate(dateObj);
                    return date != null && !date.isBefore(debut) && date.isBefore(fin);
                })
                .count();
    }

    // ========== TENDANCES GLOBALES ==========
    private List<TendanceDTO> getTendancesGlobales() {
        log.info("📊 Récupération des tendances globales");

        List<TendanceDTO> tendances = new ArrayList<>();
        List<Map<String, Object>> allOffres = getAllOffres();
        List<Map<String, Object>> allCandidatures = getAllCandidatures();

        Map<String, Long> offresParMois = countByMonth(allOffres, "dateCreation");
        Map<String, Long> candidaturesParMois = countByMonth(allCandidatures, "dateSoumission");
        Map<String, Long> recrutementsParMois = countRecrutementsByMonth(allCandidatures);

        YearMonth now = YearMonth.now();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = now.minusMonths(i);
            String monthKey = ym.toString();

            tendances.add(TendanceDTO.builder()
                    .mois(ym.format(MONTH_FORMATTER))
                    .nbOffres(offresParMois.getOrDefault(monthKey, 0L))
                    .nbCandidatures(candidaturesParMois.getOrDefault(monthKey, 0L))
                    .nbRecrutements(recrutementsParMois.getOrDefault(monthKey, 0L))
                    .build());
        }

        return tendances;
    }

    // ========== TENDANCES RECRUTEUR ==========
    private List<TendanceDTO> getTendancesRecruteur(List<Map<String, Object>> offres, List<Map<String, Object>> candidatures) {
        List<TendanceDTO> tendances = new ArrayList<>();
        Map<String, Long> offresParMois = countByMonth(offres, "dateCreation");
        Map<String, Long> candidaturesParMois = countByMonth(candidatures, "dateSoumission");
        Map<String, Long> recrutementsParMois = countRecrutementsByMonth(candidatures);

        YearMonth now = YearMonth.now();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = now.minusMonths(i);
            String monthKey = ym.toString();
            tendances.add(TendanceDTO.builder()
                    .mois(ym.format(MONTH_FORMATTER))
                    .nbOffres(offresParMois.getOrDefault(monthKey, 0L))
                    .nbCandidatures(candidaturesParMois.getOrDefault(monthKey, 0L))
                    .nbRecrutements(recrutementsParMois.getOrDefault(monthKey, 0L))
                    .build());
        }
        return tendances;
    }

    // ========== TENDANCES CANDIDAT ==========
    private List<TendanceDTO> getTendancesCandidat(List<Map<String, Object>> candidatures) {
        List<TendanceDTO> tendances = new ArrayList<>();
        Map<String, Long> candidaturesParMois = countByMonth(candidatures, "dateSoumission");
        Map<String, Long> recrutementsParMois = countRecrutementsByMonth(candidatures);

        YearMonth now = YearMonth.now();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = now.minusMonths(i);
            String monthKey = ym.toString();
            tendances.add(TendanceDTO.builder()
                    .mois(ym.format(MONTH_FORMATTER))
                    .nbCandidatures(candidaturesParMois.getOrDefault(monthKey, 0L))
                    .nbRecrutements(recrutementsParMois.getOrDefault(monthKey, 0L))
                    .nbOffres(0L)
                    .build());
        }
        return tendances;
    }

    // ========== COUNT RECRUTEMENTS BY MONTH ==========
    private Map<String, Long> countRecrutementsByMonth(List<Map<String, Object>> candidatures) {
        if (candidatures == null || candidatures.isEmpty()) {
            return new HashMap<>();
        }

        return candidatures.stream()
                .filter(c -> "ACCEPTE".equals(c.get("statut")))
                .filter(c -> {
                    Object dateObj = c.get("dateModification");
                    if (dateObj == null) {
                        dateObj = c.get("dateDerniereModification");
                    }
                    if (dateObj == null) {
                        dateObj = c.get("dateSoumission");
                    }
                    return dateObj != null;
                })
                .collect(Collectors.groupingBy(
                        c -> {
                            Object dateObj = c.get("dateModification");
                            if (dateObj == null) {
                                dateObj = c.get("dateDerniereModification");
                            }
                            if (dateObj == null) {
                                dateObj = c.get("dateSoumission");
                            }
                            String date = dateObj.toString();
                            return date.length() >= 7 ? date.substring(0, 7) : date;
                        },
                        Collectors.counting()
                ));
    }

    // ========== CALCULS ==========
    private Double calculerCroissanceMensuelle() {
        try {
            Long totalUsers = statService.getStat("total_users");
            Long totalUsersPrevMonth = statService.getStat("total_users_prev_month");

            if (totalUsersPrevMonth == null || totalUsersPrevMonth == 0) {
                return 0.0;
            }

            double croissance = ((double) (totalUsers - totalUsersPrevMonth) / totalUsersPrevMonth) * 100;
            return Math.round(croissance * 10.0) / 10.0;

        } catch (Exception e) {
            log.error("❌ Erreur calcul croissance mensuelle: {}", e.getMessage());
            return 0.0;
        }
    }

    private Integer calculerJoursMoyenRecrutement(List<Map<String, Object>> candidatures) {
        if (candidatures == null || candidatures.isEmpty()) {
            return 0;
        }

        List<Long> durees = new ArrayList<>();

        for (Map<String, Object> c : candidatures) {
            String statut = (String) c.get("statut");
            if (!"ACCEPTE".equals(statut)) continue;

            try {
                Object dateSoumissionObj = c.get("dateSoumission");
                Object dateModificationObj = c.get("dateModification");
                if (dateModificationObj == null) {
                    dateModificationObj = c.get("dateDerniereModification");
                }

                if (dateSoumissionObj == null || dateModificationObj == null) continue;

                LocalDateTime dateSoumission = parseDate(dateSoumissionObj);
                LocalDateTime dateModification = parseDate(dateModificationObj);

                if (dateSoumission == null || dateModification == null) continue;

                long jours = ChronoUnit.DAYS.between(dateSoumission, dateModification);
                if (jours >= 0 && jours <= 365) {
                    durees.add(jours);
                }

            } catch (Exception e) {
                log.warn("⚠️ Erreur calcul temps: {}", e.getMessage());
            }
        }

        if (durees.isEmpty()) return 0;

        double moyenne = durees.stream().mapToLong(Long::longValue).average().orElse(0.0);
        return (int) Math.round(moyenne);
    }

    private LocalDateTime parseDate(Object dateObj) {
        if (dateObj == null) return null;
        try {
            if (dateObj instanceof LocalDateTime) return (LocalDateTime) dateObj;
            if (dateObj instanceof String) {
                String dateStr = (String) dateObj;
                if (dateStr.contains("T")) return LocalDateTime.parse(dateStr);
                if (dateStr.contains(" ")) return LocalDateTime.parse(dateStr.replace(" ", "T"));
                if (dateStr.matches("\\d{4}-\\d{2}-\\d{2}")) {
                    return LocalDateTime.parse(dateStr + "T00:00:00");
                }
            }
        } catch (Exception e) {
            log.warn("⚠️ Erreur parsing date: {}", e.getMessage());
        }
        return null;
    }

    // ========== MÉTHODES UTILITAIRES ==========
    private Map<String, Long> countByMonth(List<Map<String, Object>> items, String dateField) {
        if (items == null || items.isEmpty()) return new HashMap<>();
        return items.stream()
                .filter(item -> item.get(dateField) != null)
                .collect(Collectors.groupingBy(
                        item -> {
                            String date = item.get(dateField).toString();
                            return date.length() >= 7 ? date.substring(0, 7) : date;
                        },
                        Collectors.counting()
                ));
    }

    private List<Map<String, Object>> getAllOffres() {
        try {
            HttpHeaders headers = new HttpHeaders();
            HttpEntity<Void> entity = new HttpEntity<>(headers);
            ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                    OFFER_LIST_URL, HttpMethod.GET, entity,
                    new ParameterizedTypeReference<List<Map<String, Object>>>() {}
            );
            return response.getBody() != null ? response.getBody() : new ArrayList<>();
        } catch (Exception e) {
            log.warn("⚠️ Erreur récupération offres: {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    private List<Map<String, Object>> getAllCandidatures() {
        try {
            HttpHeaders headers = new HttpHeaders();
            HttpEntity<Void> entity = new HttpEntity<>(headers);
            ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                    CANDIDATURE_LIST_URL, HttpMethod.GET, entity,
                    new ParameterizedTypeReference<List<Map<String, Object>>>() {}
            );
            return response.getBody() != null ? response.getBody() : new ArrayList<>();
        } catch (Exception e) {
            log.warn("⚠️ Erreur récupération candidatures: {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    private List<Map<String, Object>> getOffresByRecruteur(UUID recruteurId, String token) {
        try {
            List<Map<String, Object>> allOffres = getAllOffres();
            return allOffres.stream()
                    .filter(o -> {
                        Object recId = o.get("recruteurId");
                        return recId != null && recId.toString().equals(recruteurId.toString());
                    })
                    .collect(Collectors.toList());
        } catch (Exception e) {
            log.warn("⚠️ Erreur récupération offres recruteur: {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    private List<Map<String, Object>> getCandidaturesByOffres(List<Map<String, Object>> offres, String token) {
        try {
            if (offres.isEmpty()) return new ArrayList<>();
            List<Map<String, Object>> allCandidatures = getAllCandidatures();
            Set<String> offreIds = offres.stream()
                    .map(o -> o.get("id").toString())
                    .collect(Collectors.toSet());
            return allCandidatures.stream()
                    .filter(c -> {
                        Object offreId = c.get("offreId");
                        return offreId != null && offreIds.contains(offreId.toString());
                    })
                    .collect(Collectors.toList());
        } catch (Exception e) {
            log.warn("⚠️ Erreur récupération candidatures par offres: {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    private List<Map<String, Object>> getCandidaturesByCandidat(UUID candidatId, String token) {
        try {
            List<Map<String, Object>> allCandidatures = getAllCandidatures();
            return allCandidatures.stream()
                    .filter(c -> {
                        Object candId = c.get("candidatId");
                        return candId != null && candId.toString().equals(candidatId.toString());
                    })
                    .collect(Collectors.toList());
        } catch (Exception e) {
            log.warn("⚠️ Erreur récupération candidatures candidat: {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    private long getFavorisCount(UUID candidatId, String token) {
        try {
            HttpHeaders headers = new HttpHeaders();
            if (token != null && !token.isEmpty()) headers.setBearerAuth(token);
            HttpEntity<Void> entity = new HttpEntity<>(headers);
            ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                    FAVORIS_LIST_URL + candidatId, HttpMethod.GET, entity,
                    new ParameterizedTypeReference<List<Map<String, Object>>>() {}
            );
            List<Map<String, Object>> favoris = response.getBody();
            return favoris != null ? favoris.size() : 0;
        } catch (Exception e) {
            log.warn("⚠️ Erreur récupération favoris: {}", e.getMessage());
            return 0;
        }
    }

    private List<ActiviteDTO> getActivites() {
        return List.of(
                ActiviteDTO.builder()
                        .date(LocalDateTime.now().minusHours(2).toString())
                        .type("CANDIDATURE")
                        .libelle("Nouvelle candidature")
                        .details("Développeur Java - Société X")
                        .build(),
                ActiviteDTO.builder()
                        .date(LocalDateTime.now().minusHours(5).toString())
                        .type("OFFRE")
                        .libelle("Nouvelle offre publiée")
                        .details("Data Scientist - Startup Y")
                        .build()
        );
    }

    private List<ActiviteDTO> getActivitesRecruteur(List<Map<String, Object>> candidatures) {
        List<ActiviteDTO> activites = new ArrayList<>();
        candidatures.stream()
                .sorted((a, b) -> {
                    String dateA = a.get("dateSoumission") != null ? a.get("dateSoumission").toString() : "";
                    String dateB = b.get("dateSoumission") != null ? b.get("dateSoumission").toString() : "";
                    return dateB.compareTo(dateA);
                })
                .limit(5)
                .forEach(c -> {
                    String offreTitre = c.get("offreTitre") != null ? c.get("offreTitre").toString() : "Offre inconnue";
                    activites.add(ActiviteDTO.builder()
                            .date(c.get("dateSoumission") != null ? c.get("dateSoumission").toString() : LocalDateTime.now().toString())
                            .type("CANDIDATURE")
                            .libelle("Nouvelle candidature reçue")
                            .details("Poste: " + offreTitre)
                            .build());
                });
        return activites;
    }

    private List<ActiviteDTO> getActivitesCandidat(List<Map<String, Object>> candidatures) {
        List<ActiviteDTO> activites = new ArrayList<>();
        candidatures.stream()
                .sorted((a, b) -> {
                    String dateA = a.get("dateSoumission") != null ? a.get("dateSoumission").toString() : "";
                    String dateB = b.get("dateSoumission") != null ? b.get("dateSoumission").toString() : "";
                    return dateB.compareTo(dateA);
                })
                .limit(5)
                .forEach(c -> {
                    String statut = c.get("statut") != null ? c.get("statut").toString() : "Inconnu";
                    activites.add(ActiviteDTO.builder()
                            .date(c.get("dateSoumission") != null ? c.get("dateSoumission").toString() : LocalDateTime.now().toString())
                            .type("CANDIDATURE")
                            .libelle("Candidature " + statut.toLowerCase())
                            .details("Statut: " + statut)
                            .build());
                });
        return activites;
    }

    private ResumeDTO getResumeGlobal() {
        return ResumeDTO.builder()
                .tauxConversion(calculerTaux(
                        statService.getStat("candidatures_acceptees"),
                        statService.getStat("total_candidatures")
                ))
                .tauxAcceptation(calculerTaux(
                        statService.getStat("candidatures_acceptees"),
                        statService.getStat("total_candidatures")
                ))
                .croissanceMensuelle(calculerCroissanceMensuelle())
                .joursMoyenRecrutement(calculerJoursMoyenRecrutement(getAllCandidatures()))
                .build();
    }

    private Double calculerTaux(Long numerateur, Long denominateur) {
        if (denominateur == null || denominateur == 0) return 0.0;
        return (double) numerateur / denominateur * 100;
    }

    private DashboardDTO getDefaultDashboard() {
        return DashboardDTO.builder()
                .statuts(StatutsDTO.builder().build())
                .tendances(new ArrayList<>())
                .activites(new ArrayList<>())
                .resume(ResumeDTO.builder()
                        .joursMoyenRecrutement(0)
                        .tauxConversion(0.0)
                        .tauxAcceptation(0.0)
                        .croissanceMensuelle(0.0)
                        .build())
                .dateGeneration(LocalDateTime.now())
                .build();
    }
}