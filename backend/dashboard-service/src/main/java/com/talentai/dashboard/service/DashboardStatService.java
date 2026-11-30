package com.talentai.dashboard.service;

import com.talentai.dashboard.entity.*;
import com.talentai.dashboard.repository.RapportStatistiqueRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.talentai.dashboard.dto.*;  // ✅ AJOUTER CET IMPORT
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardStatService {

    private final RapportStatistiqueRepository rapportRepository;
    private final ConcurrentHashMap<String, Long> counters = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Long> monthlyCounters = new ConcurrentHashMap<>();

    @PostConstruct
    public void init() {
        log.info("📊 DashboardStatService initialisé");
        chargerDernierRapport();
    }

    @Transactional
    public void chargerDernierRapport() {
        try {
            List<RapportStatistique> rapports = rapportRepository.findAll();
            if (!rapports.isEmpty()) {
                RapportStatistique dernier = rapports.get(rapports.size() - 1);
                DemographieUtilisateur demo = dernier.getDemographieUtilisateur();
                IndicateurPerformance ind = dernier.getIndicateurPerformance();
                
                if (demo != null) {
                    counters.put("users_candidat", demo.getTotalCandidatsInscrits());
                    counters.put("users_recruteur", demo.getTotalRecruteursInscrits());
                    counters.put("active_users", demo.getTotalComptesActifs());
                    counters.put("inactive_users", demo.getTotalComptesDesactives());
                    counters.put("total_users", demo.getTotalCandidatsInscrits() + demo.getTotalRecruteursInscrits());
                }
                if (ind != null) {
                    counters.put("total_offers", ind.getTotalOffresActives());
                    counters.put("active_offers", ind.getTotalOffresActives());
                    counters.put("total_candidatures", ind.getVolumeCandidaturesMensuelles());
                    counters.put("candidatures_acceptees", ind.getTotalRecrutementsFinalises());
                }
                log.info("📊 Compteurs chargés depuis le dernier rapport");
            }
        } catch (Exception e) {
            log.warn("⚠️ Aucun rapport existant, compteurs à 0");
        }
    }

    public void incrementStat(String metricKey, Long increment) {
        counters.merge(metricKey, increment, Long::sum);
        log.info("📊 Incrément {}: {}", metricKey, counters.get(metricKey));
    }

    public void incrementMonthlyStat(String monthKey, String metricKey, Long increment) {
        String key = monthKey + "_" + metricKey;
        monthlyCounters.merge(key, increment, Long::sum);
        log.info("📊 Incrément mensuel {}: {}", key, monthlyCounters.get(key));
    }

    public Long getStat(String metricKey) {
        return counters.getOrDefault(metricKey, 0L);
    }

    public Long getMonthlyStat(String yearMonth, String metricKey) {
        String key = yearMonth + "_" + metricKey;
        return monthlyCounters.getOrDefault(key, 0L);
    }

    public void setStat(String metricKey, Long value) {
        counters.put(metricKey, value);
        log.info("📊 SetStat {}: {}", metricKey, value);
    }

    // ✅ NOUVEAU - Sauvegarder les données du dashboard Admin
    @Transactional
    public RapportStatistique sauvegarderRapportDepuisDashboard(DashboardDTO dashboard, PeriodeRapport periode) {
        log.info("📊 Sauvegarde du rapport depuis le dashboard Admin pour la période: {}", periode);
        
        RapportStatistique rapport = new RapportStatistique();
        rapport.setDateGeneration(LocalDateTime.now());
        rapport.setTypePeriode(periode);

        // ✅ Démographie - depuis le dashboard
        StatutsDTO statuts = dashboard.getStatuts();
        DemographieUtilisateur demo = new DemographieUtilisateur();
        demo.setTotalCandidatsInscrits(statuts.getTotalCandidats() != null ? statuts.getTotalCandidats() : 0L);
        demo.setTotalRecruteursInscrits(statuts.getTotalRecruteurs() != null ? statuts.getTotalRecruteurs() : 0L);
        demo.setTotalComptesActifs(statuts.getComptesActifs() != null ? statuts.getComptesActifs() : 0L);
        demo.setTotalComptesDesactives(statuts.getComptesInactifs() != null ? statuts.getComptesInactifs() : 0L);
        rapport.setDemographieUtilisateur(demo);

        // ✅ Performance - depuis le dashboard
        IndicateurPerformance ind = new IndicateurPerformance();
        ind.setTotalOffresActives(statuts.getTotalOffresActives() != null ? statuts.getTotalOffresActives() : 0L);
        ind.setTotalRecrutementsFinalises(statuts.getTotalRecrutementsFinalises() != null ? statuts.getTotalRecrutementsFinalises() : 0L);
        ind.setVolumeCandidaturesMensuelles(statuts.getTotalCandidatures() != null ? statuts.getTotalCandidatures() : 0L);
        rapport.setIndicateurPerformance(ind);

        // ✅ Tendances - depuis le dashboard
        List<TendanceMensuelle> tendances = new ArrayList<>();
        for (TendanceDTO tDTO : dashboard.getTendances()) {
            TendanceMensuelle t = new TendanceMensuelle();
            t.setAnneeMois(tDTO.getMois());
            t.setVolumeCandidatures(tDTO.getNbCandidatures() != null ? tDTO.getNbCandidatures() : 0L);
            t.setRecrutementsReussis(tDTO.getNbRecrutements() != null ? tDTO.getNbRecrutements() : 0L);
            t.setNouvellesOffresPubliees(tDTO.getNbOffres() != null ? tDTO.getNbOffres() : 0L);
            t.setRapportStatistique(rapport);
            tendances.add(t);
        }
        rapport.setTendancesMensuelles(tendances);

        // ✅ Sauvegarder
        RapportStatistique saved = rapportRepository.save(rapport);
        log.info("✅ Rapport sauvegardé avec ID: {}", saved.getId());
        log.info("   - Démographie: Candidats={}, Recruteurs={}", 
                demo.getTotalCandidatsInscrits(), demo.getTotalRecruteursInscrits());
        log.info("   - Performance: Offres={}, Candidatures={}, Recrutements={}",
                ind.getTotalOffresActives(), ind.getVolumeCandidaturesMensuelles(), ind.getTotalRecrutementsFinalises());
        log.info("   - {} tendances mensuelles", tendances.size());
        
        return saved;
    }

    @Transactional
    public RapportStatistique genererRapport(PeriodeRapport periode) {
        log.info("📊 Génération du rapport: {}", periode);
        
        RapportStatistique rapport = new RapportStatistique();
        rapport.setDateGeneration(LocalDateTime.now());
        rapport.setTypePeriode(periode);

        DemographieUtilisateur demo = new DemographieUtilisateur();
        demo.setTotalCandidatsInscrits(getStat("users_candidat"));
        demo.setTotalRecruteursInscrits(getStat("users_recruteur"));
        demo.setTotalComptesActifs(getStat("active_users"));
        demo.setTotalComptesDesactives(getStat("inactive_users"));
        rapport.setDemographieUtilisateur(demo);

        IndicateurPerformance ind = new IndicateurPerformance();
        ind.setTotalOffresActives(getStat("total_offers"));
        ind.setTotalRecrutementsFinalises(getStat("candidatures_acceptees"));
        ind.setVolumeCandidaturesMensuelles(getStat("total_candidatures"));
        rapport.setIndicateurPerformance(ind);

        List<TendanceMensuelle> tendances = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = YearMonth.now().minusMonths(i);
            String monthKey = ym.toString();
            
            TendanceMensuelle t = new TendanceMensuelle();
            t.setAnneeMois(monthKey);
            t.setVolumeCandidatures(getMonthlyStat(monthKey, "candidatures"));
            t.setRecrutementsReussis(getMonthlyStat(monthKey, "recrutements"));
            t.setNouvellesOffresPubliees(getMonthlyStat(monthKey, "offres"));
            t.setRapportStatistique(rapport);
            tendances.add(t);
        }
        rapport.setTendancesMensuelles(tendances);

        RapportStatistique saved = rapportRepository.save(rapport);
        log.info("✅ Rapport sauvegardé avec ID: {}", saved.getId());
        
        return saved;
    }

    @Transactional(readOnly = true)
    public RapportStatistique getRapportComplet(UUID id) {
        RapportStatistique rapport = rapportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rapport non trouvé"));
        
        log.info("📊 Rapport {} chargé", id);
        log.info("   - Démographie: Candidats={}, Recruteurs={}",
                rapport.getDemographieUtilisateur().getTotalCandidatsInscrits(),
                rapport.getDemographieUtilisateur().getTotalRecruteursInscrits());
        log.info("   - Performance: Offres={}, Candidatures={}, Recrutements={}",
                rapport.getIndicateurPerformance().getTotalOffresActives(),
                rapport.getIndicateurPerformance().getVolumeCandidaturesMensuelles(),
                rapport.getIndicateurPerformance().getTotalRecrutementsFinalises());
        log.info("   - {} tendances mensuelles", rapport.getTendancesMensuelles().size());
        
        return rapport;
    }
}