// src/main/java/com/talentai/ai/service/TrainingSession.java
package com.talentai.ai.analysis.fine_tuning;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class TrainingSession {
    private String sessionId;
    private String modelName;
    private String status; // STARTED, RUNNING, COMPLETED, FAILED
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String trainingDataPath;
    private int samplesCount;
    private String command;
    private String output;
    private String error;
}