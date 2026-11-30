package com.talentai.dashboard.consumer;

import com.talentai.dashboard.event.UserEvent;
import com.talentai.dashboard.service.DashboardStatService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

import java.time.YearMonth;

@Component
@RequiredArgsConstructor
@Slf4j
public class UserEventConsumer {

    private final DashboardStatService statService;

    @KafkaListener(topics = "user.events", groupId = "dashboard-service")
    public void consume(@Payload UserEvent event, Acknowledgment ack) {
        try {
            log.info("📨 User event: {} - {}", event.getEventType(), event.getEmail());
            
            String currentMonth = YearMonth.now().toString();
            
            if ("REGISTER".equals(event.getEventType())) {
                String roleKey = "users_" + event.getRole().toLowerCase();
                statService.incrementStat(roleKey, 1L);
                statService.incrementStat("total_users", 1L);
                // ✅ Alimenter les tendances mensuelles
                statService.incrementMonthlyStat(currentMonth, "users", 1L);
            }
            if ("UPDATE_STATUS".equals(event.getEventType())) {
                if (Boolean.TRUE.equals(event.getEstActif())) {
                    statService.incrementStat("active_users", 1L);
                } else {
                    statService.incrementStat("inactive_users", 1L);
                }
            }
            ack.acknowledge();
        } catch (Exception e) {
            log.error("❌ Erreur lors du traitement: {}", e.getMessage());
            ack.acknowledge();
        }
    }
}