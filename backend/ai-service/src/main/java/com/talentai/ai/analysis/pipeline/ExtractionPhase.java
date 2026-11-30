// src/main/java/com/talentai/ai/analysis/pipeline/ExtractionPhase.java
package com.talentai.ai.analysis.pipeline;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.talentai.ai.analysis.core.AISystemContext;
import com.talentai.ai.analysis.model.ParsedResume;
import com.talentai.ai.analysis.utils.JsonUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.stereotype.Component;

import java.util.ArrayList;

@Component
@RequiredArgsConstructor
@Slf4j
public class ExtractionPhase {

    private final ChatClient chatClient;
    private final ObjectMapper objectMapper;
    private final JsonUtils jsonUtils;

    private static final int MAX_RETRIES = 2;
    private static final int MAX_RESUME_LENGTH = 3000;

    public ParsedResume execute(AISystemContext context) {
        log.info("📝 Extraction phase - Extracting and parsing resume");

        String resumeText = context.getResumeText();
        if (resumeText == null || resumeText.isEmpty()) {
            log.warn("⚠️ Resume text is empty");
            return createEmptyParsedResume();
        }

        if (resumeText.length() > MAX_RESUME_LENGTH) {
            resumeText = resumeText.substring(0, MAX_RESUME_LENGTH) + "...";
            log.info("📄 Resume tronqué à {} caractères", MAX_RESUME_LENGTH);
        }

        for (int attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                log.info("🔄 Tentative {} de parsing", attempt);

                String response = chatClient.prompt()
                        .messages(
                                new SystemMessage(buildExtractionSystemPrompt()),
                                new UserMessage(buildExtractionPrompt(resumeText))
                        )
                        .call()
                        .content();

                if (response == null || response.isEmpty()) {
                    log.warn("⚠️ Réponse vide, tentative {}", attempt);
                    continue;
                }

                String cleanJson = jsonUtils.extractJson(response);

                // ✅ AFFICHER LE JSON EXTRAIT PAR L'AGENT
                log.info("📄 JSON extrait par ExtractionAgent: {}", cleanJson);

                if (cleanJson == null || cleanJson.isEmpty() || cleanJson.equals("{}")) {
                    log.warn("⚠️ JSON vide, tentative {}", attempt);
                    continue;
                }

                JsonNode rootNode = objectMapper.readTree(cleanJson);

                normalizeSkills(rootNode);
                normalizeExperience(rootNode);
                ensureContactExists(rootNode);
                ensureNameExists(rootNode);

                ParsedResume parsedResume = objectMapper.treeToValue(rootNode, ParsedResume.class);

                // ✅ AFFICHER LE RÉSULTAT DU PARSING
                log.info("✅ Extraction phase completed - Name: {}, Skills: {}",
                        parsedResume.getName(),
                        parsedResume.getSkills() != null ? parsedResume.getSkills().size() : 0);

                return parsedResume;

            } catch (Exception e) {
                log.error("❌ Tentative {} échouée: {}", attempt, e.getMessage());
                if (attempt == MAX_RETRIES) {
                    return createEmptyParsedResume();
                }
                try { Thread.sleep(1000); } catch (InterruptedException ignored) {}
            }
        }

        return createEmptyParsedResume();
    }

    private String buildExtractionSystemPrompt() {
        return """
            You are a resume parsing expert. Extract resume information into JSON format.

            ⚠️ CRITICAL RULES ⚠️:
            1. RESPOND WITH VALID JSON ONLY.
            2. DO NOT add any text before or after the JSON.
            3. DO NOT say "Here is the JSON" or "```json".
            4. DO NOT use markdown code blocks.
            5. The response must start with { and end with }.

            OUTPUT FORMAT (JSON only):
            {
              "name": "John Doe",
              "contact": {"email": "john@example.com", "phone": "+1234567890", "location": "City, Country"},
              "skills": [{"name": "Java", "proficiency": "EXPERT"}],
              "experience": [{"company": "Tech Corp", "title": "Developer", "startDate": "2020-01", "endDate": "2023-12", "description": "...", "technologies": ["Java", "Spring"]}],
              "education": [{"school": "University", "degree": "Master", "field": "Computer Science", "startDate": "2018-09", "endDate": "2020-06"}],
              "certifications": [],
              "languages": [],
              "projects": []
            }

            VALID JSON ONLY. NO OTHER TEXT.
            """;
    }

    private String buildExtractionPrompt(String resumeText) {
        return resumeText;
    }

    private void normalizeSkills(JsonNode root) {
        if (!root.has("skills") || !root.get("skills").isArray()) {
            ((ObjectNode) root).set("skills", objectMapper.createArrayNode());
            return;
        }

        ArrayNode skillsArray = (ArrayNode) root.get("skills");
        ArrayNode normalizedArray = objectMapper.createArrayNode();

        for (JsonNode skillNode : skillsArray) {
            if (skillNode.isTextual()) {
                ObjectNode normalizedSkill = objectMapper.createObjectNode();
                normalizedSkill.put("name", skillNode.asText());
                normalizedSkill.put("proficiency", "EXPERT");
                normalizedArray.add(normalizedSkill);
            } else if (skillNode.isObject()) {
                ObjectNode skillObj = skillNode.deepCopy();
                if (!skillObj.has("proficiency")) {
                    skillObj.put("proficiency", "EXPERT");
                }
                normalizedArray.add(skillObj);
            }
        }

        ((ObjectNode) root).set("skills", normalizedArray);
    }

    private void normalizeExperience(JsonNode root) {
        if (!root.has("experience") || !root.get("experience").isArray()) {
            ((ObjectNode) root).set("experience", objectMapper.createArrayNode());
            return;
        }

        ArrayNode expArray = (ArrayNode) root.get("experience");
        ArrayNode normalizedArray = objectMapper.createArrayNode();

        for (JsonNode expNode : expArray) {
            if (expNode.isObject()) {
                ObjectNode expObj = expNode.deepCopy();
                if (!expObj.has("technologies") || !expObj.get("technologies").isArray()) {
                    expObj.set("technologies", objectMapper.createArrayNode());
                }
                normalizedArray.add(expObj);
            }
        }

        ((ObjectNode) root).set("experience", normalizedArray);
    }

    private void ensureContactExists(JsonNode root) {
        if (!root.has("contact") || root.get("contact").isNull()) {
            ObjectNode contactNode = objectMapper.createObjectNode();
            contactNode.put("email", "non-disponible@email.com");
            contactNode.put("phone", "Non disponible");
            contactNode.put("location", "Non disponible");
            ((ObjectNode) root).set("contact", contactNode);
        }
    }

    private void ensureNameExists(JsonNode root) {
        if (!root.has("name") || root.get("name").isNull() || root.get("name").asText().isEmpty()) {
            ((ObjectNode) root).put("name", "Candidat");
        }
    }

    private ParsedResume createEmptyParsedResume() {
        return ParsedResume.builder()
                .name("Candidat")
                .contact(ParsedResume.Contact.builder()
                        .email("non-disponible@email.com")
                        .phone("Non disponible")
                        .location("Non disponible")
                        .build())
                .skills(new ArrayList<>())
                .experience(new ArrayList<>())
                .education(new ArrayList<>())
                .certifications(new ArrayList<>())
                .languages(new ArrayList<>())
                .projects(new ArrayList<>())
                .build();
    }
}