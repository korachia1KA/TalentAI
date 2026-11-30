package com.talentai.dashboard.consumer;

import com.talentai.dashboard.event.CandidatureEvent;
import com.talentai.dashboard.service.DashboardStatService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;

import java.time.YearMonth;

@Component
@RequiredArgsConstructor
@Slf4j
public class CandidatureEventConsumer {

    private final DashboardStatService statService;

    @KafkaListener(topics = "candidature.events", groupId = "dashboard-service")
    public void consume(CandidatureEvent event, Acknowledgment ack) {
        try {
            log.info("📨 Candidature event: {}", event.getEventType());
            
            String currentMonth = YearMonth.now().toString();
            
            if ("CREATED".equals(event.getEventType())) {
                statService.incrementStat("total_candidatures", 1L);
                statService.incrementStat("candidatures_en_attente", 1L);
                // ✅ Alimenter les tendances mensuelles
                statService.incrementMonthlyStat(currentMonth, "candidatures", 1L);
            }
            if ("STATUT_CHANGED".equals(event.getEventType()) && "ACCEPTE".equals(event.getStatut())) {
                statService.incrementStat("candidatures_acceptees", 1L);
                // ✅ Alimenter les tendances mensuelles (recrutements)
                statService.incrementMonthlyStat(currentMonth, "recrutements", 1L);
            }
            ack.acknowledge();
        } catch (Exception e) {
            log.error("❌ Erreur lors du traitement: {}", e.getMessage());
            ack.acknowledge();
        }
    }
}