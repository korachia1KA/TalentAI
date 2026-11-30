// src/main/java/com/talentai/ai/analysis/utils/LanguageUtils.java
package com.talentai.ai.analysis.utils;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.regex.Pattern;

@Component
@Slf4j
public class LanguageUtils {

    // Mots français les plus courants pour la détection
    private static final Pattern FRENCH_PATTERN = Pattern.compile(
            "(?i)\\b(le|la|les|un|une|des|pour|dans|avec|sans|par|sur|entre|est|sont|avoir|être|faire|je|tu|il|elle|nous|vous|ils|elles|mon|ton|son|notre|votre|leur|ce|cet|cette|ces|qui|que|quoi|dont|où|quand|comment|pourquoi|combien|très|trop|assez|peu|beaucoup|plus|moins|bien|mal|mieux|pire|alors|donc|mais|ou|et|ni|car|en|vers|chez|après|avant|pendant|depuis|sous|au-dessus|autour|contre|derrière|devant|entre|parmi|sans|sauf|selon|concernant|durant|malgré|non|oui|si|soit|soi|du|au|aux|des|ces|ses|mes|tes|nos|vos|leurs|même|aussi|ainsi|environ|vers|selon|parmi|pendant|depuis|jusque|moi|toi|lui|eux|elle|elles|eux|chez|encore|toujours|jamais|rien|personne|tout|tous|toute|toutes|quel|quelle|quels|quelles|même|autres)\\b"
    );

    private static final double FRENCH_THRESHOLD = 0.08;

    public String detectLanguage(String text) {
        if (text == null || text.isEmpty()) {
            log.debug("🌐 Texte vide, langue par défaut: fr");
            return "fr";
        }

        String lowerText = text.toLowerCase();
        String[] words = lowerText.split("\\s+");
        int wordCount = words.length;

        if (wordCount < 5) {
            log.debug("🌐 Texte trop court ({} mots), langue par défaut: fr", wordCount);
            return "fr";
        }

        // Compter les mots français
        java.util.regex.Matcher matcher = FRENCH_PATTERN.matcher(lowerText);
        int frenchWordCount = 0;
        while (matcher.find()) {
            frenchWordCount++;
        }

        double frenchRatio = (double) frenchWordCount / wordCount;

        String detectedLanguage = frenchRatio > FRENCH_THRESHOLD ? "fr" : "en";
        log.debug("🌐 Détection de langue: {} mots français sur {}, ratio={:.3f}, langue={}",
                frenchWordCount, wordCount, frenchRatio, detectedLanguage);

        return detectedLanguage;
    }

    public String getLanguageLabel(String language) {
        return "fr".equals(language) ? "Français" : "English";
    }
}