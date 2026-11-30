// src/main/java/com/talentai/ai/finetuning/DataProcessor.java
package com.talentai.ai.analysis.fine_tuning;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataProcessor {

    private final ObjectMapper objectMapper;

    @Value("${app.fine-tuning.data-path:./data/training}")
    private String dataPath;

    public List<Map<String, Object>> prepareTrainingData() {
        List<Map<String, Object>> trainingData = new ArrayList<>();
        Path path = Paths.get(dataPath);

        try {
            if (Files.exists(path)) {
                Files.walk(path)
                        .filter(Files::isRegularFile)
                        .filter(p -> p.toString().endsWith(".jsonl"))
                        .forEach(file -> {
                            try {
                                List<String> lines = Files.readAllLines(file);
                                for (String line : lines) {
                                    if (line.trim().isEmpty()) continue;
                                    Map<String, Object> data = objectMapper.readValue(line, Map.class);
                                    trainingData.add(data);
                                }
                            } catch (IOException e) {
                                log.error("Error reading file: {}", file, e);
                            }
                        });
            }
        } catch (IOException e) {
            log.error("Error loading data: {}", e.getMessage());
        }

        log.info("📊 Prepared {} training samples", trainingData.size());
        return trainingData;
    }
}