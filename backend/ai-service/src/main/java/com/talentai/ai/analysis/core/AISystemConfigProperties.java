package com.talentai.ai.analysis.core;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AISystemConfigProperties {
    private String chatModel;
    private String embeddingModel;
    private Double temperature;
    private boolean ragEnabled;
    private boolean mcpEnabled;
}
