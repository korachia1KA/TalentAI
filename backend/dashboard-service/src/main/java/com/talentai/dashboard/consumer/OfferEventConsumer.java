package com.talentai.dashboard.consumer;

import com.talentai.dashboard.event.OfferEvent;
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
public class OfferEventConsumer {

    private final DashboardStatService statService;

    @KafkaListener(topics = "offer.events", groupId = "dashboard-service")
    public void consume(OfferEvent event, Acknowledgment ack) {
        try {
            log.info("📨 Offer event: {}", event.getEventType());
            
            String currentMonth = YearMonth.now().toString();
            
            if ("CREATED".equals(event.getEventType())) {
                statService.incrementStat("total_offers", 1L);
                // ✅ Alimenter les tendances mensuelles
                statService.incrementMonthlyStat(currentMonth, "offres", 1L);
            }
            if ("ACTIVATED".equals(event.getEventType())) {
                statService.incrementStat("active_offers", 1L);
            }
            ack.acknowledge();
        } catch (Exception e) {
            log.error("❌ Erreur lors du traitement: {}", e.getMessage());
            ack.acknowledge();
        }
    }
}