// src/main/java/com/talentai/ai/analysis/utils/JsonUtils.java
package com.talentai.ai.analysis.utils;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class JsonUtils {

    public String extractJson(String response) {
        if (response == null || response.isEmpty()) {
            log.warn("⚠️ Réponse vide");
            return "{}";
        }

        // ✅ 1. Nettoyer les backticks
        String cleaned = response
                .replaceAll("```json\\s*", "")
                .replaceAll("```\\s*", "")
                .replaceAll("`", "")
                .trim();

        // ✅ 2. Trouver le début du JSON
        int start = cleaned.indexOf('{');
        if (start < 0) {
            start = cleaned.indexOf('[');
        }

        if (start < 0) {
            log.warn("⚠️ Aucun JSON trouvé");
            return "{}";
        }

        // ✅ 3. Extraire le JSON complet avec comptage des accolades
        String json = extractCompleteJson(cleaned, start);

        if (json == null || json.isEmpty() || json.equals("{}")) {
            log.warn("⚠️ JSON vide ou incomplet");
            return "{}";
        }

        return json;
    }

    private String extractCompleteJson(String text, int start) {
        int braceCount = 0;
        boolean inString = false;
        boolean escaped = false;
        int end = start;

        for (int i = start; i < text.length(); i++) {
            char c = text.charAt(i);

            if (escaped) {
                escaped = false;
                continue;
            }

            if (c == '\\') {
                escaped = true;
                continue;
            }

            if (c == '"' && !escaped) {
                inString = !inString;
                continue;
            }

            if (!inString) {
                if (c == '{' || c == '[') {
                    braceCount++;
                } else if (c == '}' || c == ']') {
                    braceCount--;
                }
            }

            if (braceCount == 0) {
                end = i + 1;
                break;
            }
        }

        if (end == start) {
            end = text.length();
        }

        String json = text.substring(start, end).trim();

        if (braceCount > 0) {
            json = completeJson(json);
        }

        return json;
    }

    private String completeJson(String partialJson) {
        if (partialJson == null || partialJson.isEmpty()) {
            return "{}";
        }

        String result = partialJson.trim();
        int openBraces = 0;
        int openBrackets = 0;
        boolean inString = false;
        boolean escaped = false;

        for (char c : result.toCharArray()) {
            if (escaped) {
                escaped = false;
                continue;
            }
            if (c == '\\') {
                escaped = true;
                continue;
            }
            if (c == '"' && !escaped) {
                inString = !inString;
                continue;
            }
            if (!inString) {
                if (c == '{') openBraces++;
                else if (c == '}') openBraces--;
                else if (c == '[') openBrackets++;
                else if (c == ']') openBrackets--;
            }
        }

        for (int i = 0; i < openBraces; i++) {
            result += "}";
        }
        for (int i = 0; i < openBrackets; i++) {
            result += "]";
        }

        return result;
    }

    public boolean isValidJson(String json) {
        if (json == null || json.isEmpty()) {
            return false;
        }
        json = json.trim();
        return (json.startsWith("{") && json.endsWith("}")) ||
                (json.startsWith("[") && json.endsWith("]"));
    }
}