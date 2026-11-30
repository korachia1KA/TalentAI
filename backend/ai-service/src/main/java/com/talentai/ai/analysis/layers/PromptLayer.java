// src/main/java/com/talentai/ai/analysis/layers/PromptLayer.java
package com.talentai.ai.analysis.layers;

import com.talentai.ai.analysis.core.AISystemContext;
import com.talentai.ai.analysis.core.AISystemConfigProperties;
import com.talentai.ai.analysis.model.MatchAnalysis;
import com.talentai.ai.analysis.model.ParsedResume;
import com.talentai.ai.analysis.model.SoftSkillsAnalysis;
import com.talentai.ai.analysis.utils.LanguageUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class PromptLayer {

    private final AISystemConfigProperties config;
    private final LanguageUtils languageUtils;

    /**
     * Construit le prompt système unifié avec la langue détectée
     */
    public String buildSystemPrompt(String detectedLanguage) {
        boolean isFrench = "fr".equals(detectedLanguage);

        if (isFrench) {
            return """
                Vous êtes un expert en recrutement RH utilisant le système IA TalentAI.
                Votre tâche est d'analyser les CV des candidats par rapport aux descriptions de poste avec une extrême précision.

                === CAPACITÉS DU SYSTÈME ===
                - RAG: Récupération de contexte depuis la base de connaissances
                - MCP: Exécution du protocole de contexte de modèle
                - Agentic: Pipeline d'analyse multi-phase
                - Fine-Tuning: Optimisation spécifique au domaine

                === RÈGLES D'ANALYSE ===
                1. La réponse DOIT être en JSON valide uniquement, sans texte supplémentaire.
                2. Soyez objectif, juste et impartial.
                3. Considérez:
                   - Correspondance des compétences techniques (60% du poids)
                   - Pertinence de l'expérience (20% du poids)
                   - Alignement de la formation (10% du poids)
                   - Indicateurs de soft skills (10% du poids)
                4. Identifiez les compétences explicitement mentionnées dans les deux documents.
                5. Fournissez une justification constructive du score.
                6. Utilisez le contexte RAG pour enrichir votre analyse.
                7. Suivez le protocole MCP pour un raisonnement structuré.

                === FORMAT DE SORTIE ===
                {
                  "score": 75.5,
                  "matchingSkills": ["Java", "Spring Boot"],
                  "missingSkills": ["Kubernetes", "Docker"],
                  "partialSkills": ["AWS (basique)"],
                  "justification": "Justification détaillée...",
                  "summary": "Résumé du candidat...",
                  "recommendation": "INTERVIEW",
                  "confidenceLevel": "HIGH",
                  "estimatedAccuracy": 0.88,
                  "ragInsights": ["Aperçu du RAG"],
                  "mcpAnalysis": "Résumé de l'analyse MCP"
                }

                === RECOMMANDATIONS ===
                - 80-100: "INTERVIEW"
                - 60-79: "CONSIDER"
                - 40-59: "REVIEW"
                - 0-39: "REJECT"

                === NIVEAUX DE CONFIANCE ===
                - HIGH: Correspondance/décalage clair
                - MEDIUM: Certaine ambiguïté
                - LOW: Informations limitées

                RÉPONDEZ UNIQUEMENT EN FRANÇAIS.
                """;
        }

        // Version anglaise
        return """
            You are an expert HR recruitment analyst using the TalentAI AI System.
            Your task is to analyze candidate resumes against job descriptions with extreme precision.

            === SYSTEM CAPABILITIES ===
            - RAG: Context retrieval from knowledge base
            - MCP: Model Context Protocol execution
            - Agentic: Multi-phase analysis pipeline
            - Fine-Tuning: Domain-specific optimization

            === ANALYSIS RULES ===
            1. Response MUST be valid JSON only, no extra text.
            2. Be objective, fair, and unbiased.
            3. Consider:
               - Technical skills match (60% weight)
               - Experience relevance (20% weight)
               - Education alignment (10% weight)
               - Soft skills indicators (10% weight)
            4. Identify skills explicitly mentioned in both documents.
            5. Provide constructive justification for the score.
            6. Use RAG context to enrich your analysis.
            7. Follow MCP protocol for structured reasoning.

            === OUTPUT FORMAT ===
            {
              "score": 75.5,
              "matchingSkills": ["Java", "Spring Boot"],
              "missingSkills": ["Kubernetes", "Docker"],
              "partialSkills": ["AWS (basic)"],
              "justification": "Detailed justification...",
              "summary": "Candidate summary...",
              "recommendation": "INTERVIEW",
              "confidenceLevel": "HIGH",
              "estimatedAccuracy": 0.88,
              "ragInsights": ["Insight from RAG"],
              "mcpAnalysis": "MCP analysis summary"
            }

            === RECOMMENDATIONS ===
            - 80-100: "INTERVIEW"
            - 60-79: "CONSIDER"
            - 40-59: "REVIEW"
            - 0-39: "REJECT"

            === CONFIDENCE LEVELS ===
            - HIGH: Clear match/mismatch
            - MEDIUM: Some ambiguity
            - LOW: Limited information

            RESPOND ONLY IN ENGLISH.
            """;
    }

    /**
     * Construit le prompt utilisateur avec la langue détectée
     */
    public String buildUserPrompt(AISystemContext context, String detectedLanguage) {
        boolean isFrench = "fr".equals(detectedLanguage);
        StringBuilder sb = new StringBuilder();

        if (isFrench) {
            sb.append("=== ANALYSE DE CANDIDATURE ===\n\n");
            sb.append("--- DÉTAILS DU POSTE ---\n");
            sb.append("Titre: ").append(context.getJobTitle() != null ? context.getJobTitle() : "Non spécifié").append("\n");
            sb.append("Description:\n").append(context.getJobDescription()).append("\n\n");
            sb.append("--- CV DU CANDIDAT ---\n");
            sb.append(context.getResumeText()).append("\n\n");
            if (context.getMotivationLetter() != null && !context.getMotivationLetter().isEmpty()) {
                sb.append("--- LETTRE DE MOTIVATION ---\n");
                sb.append(context.getMotivationLetter()).append("\n\n");
            }
            if (context.getRagData() != null && context.getRagData().getFormattedContext() != null) {
                sb.append("--- CONTEXTE RAG (Base de connaissances) ---\n");
                sb.append(context.getRagData().getFormattedContext()).append("\n\n");
            }
            if (context.getMcpData() != null) {
                sb.append("--- CONTEXTE MCP ---\n");
                sb.append("Session: ").append(context.getMcpData().getSessionId()).append("\n");
                if (context.getMcpData().getContext() != null) {
                    sb.append("Contexte: ").append(context.getMcpData().getContext()).append("\n");
                }
                sb.append("\n");
            }
            if (context.getParsedResume() != null) {
                sb.append("--- CV PARSÉ ---\n");
                sb.append("Nom: ").append(context.getParsedResume().getName()).append("\n");
                sb.append("Email: ").append(context.getParsedResume().getContact().getEmail()).append("\n");
                sb.append("Compétences: ").append(context.getParsedResume().getSkills()).append("\n");
                sb.append("Expérience: ").append(context.getParsedResume().getExperience()).append("\n\n");
            }
            sb.append("Fournissez une analyse complète au format JSON selon le schéma spécifié.");
            sb.append(" Soyez approfondi, objectif et fournissez des informations exploitables pour le recruteur.");
        } else {
            sb.append("=== JOB APPLICATION ANALYSIS ===\n\n");
            sb.append("--- JOB DETAILS ---\n");
            sb.append("Title: ").append(context.getJobTitle() != null ? context.getJobTitle() : "Not specified").append("\n");
            sb.append("Description:\n").append(context.getJobDescription()).append("\n\n");
            sb.append("--- CANDIDATE RESUME ---\n");
            sb.append(context.getResumeText()).append("\n\n");
            if (context.getMotivationLetter() != null && !context.getMotivationLetter().isEmpty()) {
                sb.append("--- MOTIVATION LETTER ---\n");
                sb.append(context.getMotivationLetter()).append("\n\n");
            }
            if (context.getRagData() != null && context.getRagData().getFormattedContext() != null) {
                sb.append("--- RAG CONTEXT (Knowledge Base) ---\n");
                sb.append(context.getRagData().getFormattedContext()).append("\n\n");
            }
            if (context.getMcpData() != null) {
                sb.append("--- MCP CONTEXT ---\n");
                sb.append("Session: ").append(context.getMcpData().getSessionId()).append("\n");
                if (context.getMcpData().getContext() != null) {
                    sb.append("Context: ").append(context.getMcpData().getContext()).append("\n");
                }
                sb.append("\n");
            }
            if (context.getParsedResume() != null) {
                sb.append("--- PARSED RESUME ---\n");
                sb.append("Name: ").append(context.getParsedResume().getName()).append("\n");
                sb.append("Email: ").append(context.getParsedResume().getContact().getEmail()).append("\n");
                sb.append("Skills: ").append(context.getParsedResume().getSkills()).append("\n");
                sb.append("Experience: ").append(context.getParsedResume().getExperience()).append("\n\n");
            }
            sb.append("Provide a comprehensive analysis in JSON format following the specified schema.");
            sb.append(" Be thorough, objective, and provide actionable insights for the recruiter.");
        }

        return sb.toString();
    }

    /**
     * Construit le prompt pour le fine-tuning
     */
    public String buildFineTuningPrompt(String resumeText, String jobDescription, Double expectedScore, String detectedLanguage) {
        boolean isFrench = "fr".equals(detectedLanguage);

        if (isFrench) {
            return """
                TÂCHE D'ANALYSE:
                CV: %s
                Poste: %s

                Score attendu: %.1f

                Fournissez votre analyse au format JSON standard.
                """.formatted(resumeText, jobDescription, expectedScore);
        }

        return """
            ANALYSIS TASK:
            Resume: %s
            Job: %s

            Expected Score: %.1f

            Provide your analysis in the standard JSON format.
            """.formatted(resumeText, jobDescription, expectedScore);
    }

    /**
     * Construit le prompt pour le guide d'entretien
     */
    public String buildInterviewGuidePrompt(AISystemContext context, String detectedLanguage) {
        boolean isFrench = "fr".equals(detectedLanguage);
        MatchAnalysis match = context.getMatchAnalysis();
        SoftSkillsAnalysis softSkills = context.getSoftSkillsAnalysis();
        ParsedResume parsedResume = context.getParsedResume();

        StringBuilder prompt = new StringBuilder();

        if (isFrench) {
            prompt.append("GÉNÉREZ UN GUIDE D'ENTRETIEN PERSONNALISÉ BASÉ SUR LE PROFIL DU CANDIDAT ET LES EXIGENCES DU POSTE.\n\n");
            prompt.append("=== DESCRIPTION DU POSTE ===\n");
            prompt.append("Titre: ").append(context.getJobTitle() != null ? context.getJobTitle() : "Non spécifié").append("\n");
            prompt.append("Description:\n").append(context.getJobDescription()).append("\n\n");
            prompt.append("--- Exigences clés ---\n");
            if (match != null) {
                if (match.getMatchingSkills() != null && !match.getMatchingSkills().isEmpty()) {
                    prompt.append("Compétences correspondantes: ").append(String.join(", ", match.getMatchingSkills())).append("\n");
                }
                if (match.getMissingSkills() != null && !match.getMissingSkills().isEmpty()) {
                    prompt.append("Compétences manquantes: ").append(String.join(", ", match.getMissingSkills())).append("\n");
                }
                if (match.getPartialSkills() != null && !match.getPartialSkills().isEmpty()) {
                    prompt.append("Compétences partielles: ").append(String.join(", ", match.getPartialSkills())).append("\n");
                }
            }
            prompt.append("\n");
        } else {
            prompt.append("GENERATE A TAILORED INTERVIEW GUIDE BASED ON THE CANDIDATE'S PROFILE AND THE JOB REQUIREMENTS.\n\n");
            prompt.append("=== JOB DESCRIPTION ===\n");
            prompt.append("Title: ").append(context.getJobTitle() != null ? context.getJobTitle() : "Not specified").append("\n");
            prompt.append("Description:\n").append(context.getJobDescription()).append("\n\n");
            prompt.append("--- Key Requirements ---\n");
            if (match != null) {
                if (match.getMatchingSkills() != null && !match.getMatchingSkills().isEmpty()) {
                    prompt.append("Matching skills: ").append(String.join(", ", match.getMatchingSkills())).append("\n");
                }
                if (match.getMissingSkills() != null && !match.getMissingSkills().isEmpty()) {
                    prompt.append("Missing skills: ").append(String.join(", ", match.getMissingSkills())).append("\n");
                }
                if (match.getPartialSkills() != null && !match.getPartialSkills().isEmpty()) {
                    prompt.append("Partial skills: ").append(String.join(", ", match.getPartialSkills())).append("\n");
                }
            }
            prompt.append("\n");
        }

        // CV détaillé
        if (parsedResume != null) {
            if (isFrench) {
                prompt.append("=== CV DU CANDIDAT ===\n");
                prompt.append("Nom: ").append(parsedResume.getName() != null ? parsedResume.getName() : "Non fourni").append("\n");
                prompt.append("Email: ").append(parsedResume.getContact() != null ? parsedResume.getContact().getEmail() : "").append("\n");
            } else {
                prompt.append("=== CANDIDATE CV ===\n");
                prompt.append("Name: ").append(parsedResume.getName() != null ? parsedResume.getName() : "Not provided").append("\n");
                prompt.append("Contact: ").append(parsedResume.getContact() != null ? parsedResume.getContact().getEmail() : "").append("\n");
            }

            // Skills
            if (parsedResume.getSkills() != null && !parsedResume.getSkills().isEmpty()) {
                prompt.append(isFrench ? "Compétences:\n" : "Skills:\n");
                for (ParsedResume.Skill skill : parsedResume.getSkills()) {
                    prompt.append("  - ").append(skill.getName()).append(" (").append(skill.getProficiency()).append(")\n");
                }
            }

            // Experience
            if (parsedResume.getExperience() != null && !parsedResume.getExperience().isEmpty()) {
                prompt.append(isFrench ? "Expérience:\n" : "Experience:\n");
                for (ParsedResume.Experience exp : parsedResume.getExperience()) {
                    prompt.append("  - ").append(exp.getTitle()).append(" at ").append(exp.getCompany())
                            .append(" (").append(exp.getStartDate()).append(" to ").append(exp.getEndDate()).append(")\n");
                    if (exp.getDescription() != null && !exp.getDescription().isEmpty()) {
                        prompt.append("    ").append(isFrench ? "Description: " : "Description: ").append(exp.getDescription()).append("\n");
                    }
                    if (exp.getTechnologies() != null && !exp.getTechnologies().isEmpty()) {
                        prompt.append("    ").append(isFrench ? "Technologies: " : "Technologies: ").append(String.join(", ", exp.getTechnologies())).append("\n");
                    }
                }
            }

            // Education
            if (parsedResume.getEducation() != null && !parsedResume.getEducation().isEmpty()) {
                prompt.append(isFrench ? "Formation:\n" : "Education:\n");
                for (ParsedResume.Education edu : parsedResume.getEducation()) {
                    prompt.append("  - ").append(edu.getDegree()).append(" from ").append(edu.getSchool())
                            .append(" (").append(edu.getStartDate()).append(" to ").append(edu.getEndDate()).append(")\n");
                    if (edu.getField() != null) prompt.append("    ").append(isFrench ? "Domaine: " : "Field: ").append(edu.getField()).append("\n");
                }
            }

            // Projects
            if (parsedResume.getProjects() != null && !parsedResume.getProjects().isEmpty()) {
                prompt.append(isFrench ? "Projets:\n" : "Projects:\n");
                for (ParsedResume.Project proj : parsedResume.getProjects()) {
                    prompt.append("  - ").append(proj.getName()).append("\n");
                    if (proj.getDescription() != null) {
                        prompt.append("    ").append(isFrench ? "Description: " : "Description: ").append(proj.getDescription()).append("\n");
                    }
                    if (proj.getTechnologies() != null && !proj.getTechnologies().isEmpty()) {
                        prompt.append("    ").append(isFrench ? "Technologies: " : "Technologies: ").append(String.join(", ", proj.getTechnologies())).append("\n");
                    }
                }
            }

            // Certifications
            if (parsedResume.getCertifications() != null && !parsedResume.getCertifications().isEmpty()) {
                prompt.append(isFrench ? "Certifications:\n" : "Certifications:\n");
                for (ParsedResume.Certification cert : parsedResume.getCertifications()) {
                    prompt.append("  - ").append(cert.getName()).append(" (").append(cert.getIssuer()).append(")\n");
                }
            }

            // Languages
            if (parsedResume.getLanguages() != null && !parsedResume.getLanguages().isEmpty()) {
                prompt.append(isFrench ? "Langues:\n" : "Languages:\n");
                for (ParsedResume.Language lang : parsedResume.getLanguages()) {
                    prompt.append("  - ").append(lang.getName()).append(" (").append(lang.getProficiency()).append(")\n");
                }
            }
            prompt.append("\n");
        }

        // Soft skills
        if (softSkills != null) {
            if (isFrench) {
                prompt.append("=== ÉVALUATION DES SOFT SKILLS ===\n");
                prompt.append("Alignement culturel: ").append(softSkills.getCulturalAlignment()).append("\n");
                prompt.append("Soft skills détectés: ").append(String.join(", ", softSkills.getSoftSkillsDetected() != null ? softSkills.getSoftSkillsDetected() : List.of())).append("\n");
                prompt.append("Forces: ").append(String.join(", ", softSkills.getStrengths() != null ? softSkills.getStrengths() : List.of())).append("\n");
                prompt.append("Faiblesses: ").append(String.join(", ", softSkills.getWeaknesses() != null ? softSkills.getWeaknesses() : List.of())).append("\n");
                prompt.append("Synthèse: ").append(softSkills.getSynthesis()).append("\n\n");
            } else {
                prompt.append("=== SOFT SKILLS ASSESSMENT ===\n");
                prompt.append("Cultural alignment: ").append(softSkills.getCulturalAlignment()).append("\n");
                prompt.append("Detected soft skills: ").append(String.join(", ", softSkills.getSoftSkillsDetected() != null ? softSkills.getSoftSkillsDetected() : List.of())).append("\n");
                prompt.append("Strengths: ").append(String.join(", ", softSkills.getStrengths() != null ? softSkills.getStrengths() : List.of())).append("\n");
                prompt.append("Weaknesses: ").append(String.join(", ", softSkills.getWeaknesses() != null ? softSkills.getWeaknesses() : List.of())).append("\n");
                prompt.append("Synthesis: ").append(softSkills.getSynthesis()).append("\n\n");
            }
        }

        // Tâche
        if (isFrench) {
            prompt.append("=== TÂCHE ===\n");
            prompt.append("Sur la base des informations ci-dessus, générez un guide d'entretien personnalisé pour ce candidat.\n");
            prompt.append("Créez des questions dans les catégories suivantes:\n");
            prompt.append("  - **Questions techniques**: Concentrez-vous sur les compétences techniques du candidat, surtout dans les domaines où les exigences du poste et les compétences du candidat divergent. Creusez les technologies et projets spécifiques.\n");
            prompt.append("  - **Questions d'approfondissement**: Approfondissez les expériences ou affirmations spécifiques du CV. Validez la profondeur des connaissances.\n");
            prompt.append("  - **Questions comportementales**: Évaluez les soft skills, le travail d'équipe, le leadership, la résolution de problèmes et l'adéquation culturelle.\n\n");
            prompt.append("Incluez également:\n");
            prompt.append("  - **Points d'attention**: préoccupations potentielles à investiguer.\n");
            prompt.append("  - **Points forts**: indicateurs positifs à confirmer.\n");
            prompt.append("  - **Grille d'évaluation**: critères pour évaluer les réponses du candidat (poids et description).\n");
            prompt.append("  - **Stratégie globale**: un bref résumé de l'approche d'entretien.\n\n");
            prompt.append("FORMAT DE SORTIE (JSON uniquement):\n");
        } else {
            prompt.append("=== TASK ===\n");
            prompt.append("Based on the above information, generate a tailored interview guide for this candidate.\n");
            prompt.append("Create questions in the following categories:\n");
            prompt.append("  - **Technical Questions**: Focus on the candidate's technical skills, especially on areas where the job requirements and the candidate's skills diverge. Probe into specific technologies and projects.\n");
            prompt.append("  - **Probing Questions**: Deepen into specific experiences or claims made in the CV. Validate the depth of knowledge.\n");
            prompt.append("  - **Behavioral Questions**: Assess soft skills, teamwork, leadership, problem-solving, and cultural fit.\n\n");
            prompt.append("Also include:\n");
            prompt.append("  - **Red Flags**: potential concerns to investigate.\n");
            prompt.append("  - **Green Flags**: positive indicators to confirm.\n");
            prompt.append("  - **Scoring Rubric**: criteria for evaluating the candidate's answers (weight and description).\n");
            prompt.append("  - **Overall Strategy**: a brief summary of the interview approach.\n\n");
            prompt.append("OUTPUT FORMAT (JSON only):\n");
        }

        prompt.append("{\n");
        prompt.append("  \"technicalQuestions\": [\"Q1\", \"Q2\", ...],\n");
        prompt.append("  \"probingQuestions\": [\"Q1\", \"Q2\", ...],\n");
        prompt.append("  \"behavioralQuestions\": [\"Q1\", \"Q2\", ...],\n");
        prompt.append("  \"redFlags\": [\"Flag1\", ...],\n");
        prompt.append("  \"greenFlags\": [\"Flag1\", ...],\n");
        prompt.append("  \"scoringRubric\": {\"criteria1\": \"weight/description\", ...},\n");
        prompt.append("  \"overallStrategy\": \"Interview strategy summary\"\n");
        prompt.append("}\n");
        prompt.append(isFrench ? "Assurez-vous que les questions sont spécifiques à ce candidat et à ce poste. Évitez les questions génériques.\n" :
                "Ensure the questions are specific to this candidate and job. Avoid generic questions.\n");

        return prompt.toString();
    }

    /**
     * Construit le prompt pour l'évaluation des soft skills
     */
    public String buildSoftSkillsPrompt(AISystemContext context, String detectedLanguage) {
        boolean isFrench = "fr".equals(detectedLanguage);

        if (isFrench) {
            return """
                ÉVALUEZ LES SOFT SKILLS ET L'ADÉQUATION CULTURELLE:

                CV: %s
                LETTRE DE MOTIVATION: %s

                ÉVALUEZ:
                1. Compétences en communication
                2. Travail d'équipe et collaboration
                3. Potentiel de leadership
                4. Approche de résolution de problèmes
                5. Alignement culturel
                6. Indicateurs d'intelligence émotionnelle

                FORMAT DE SORTIE:
                {
                  "culturalAlignment": 78.5,
                  "softSkillsDetected": ["Communication", "Teamwork", "Problem Solving"],
                  "strengths": ["Clear communication", "Collaborative approach"],
                  "weaknesses": ["Limited leadership experience"],
                  "synthesis": "Évaluation globale...",
                  "recommendation": "INTERVIEW|CONSIDER|REJECT"
                }
                """.formatted(
                    context.getResumeText(),
                    context.getMotivationLetter() != null ? context.getMotivationLetter() : "Non fournie"
            );
        }

        return """
            EVALUATE SOFT SKILLS AND CULTURAL FIT:

            RESUME: %s
            MOTIVATION LETTER: %s

            ASSESS:
            1. Communication skills
            2. Teamwork and collaboration
            3. Leadership potential
            4. Problem-solving approach
            5. Cultural alignment
            6. Emotional intelligence indicators

            OUTPUT FORMAT:
            {
              "culturalAlignment": 78.5,
              "softSkillsDetected": ["Communication", "Teamwork", "Problem Solving"],
              "strengths": ["Clear communication", "Collaborative approach"],
              "weaknesses": ["Limited leadership experience"],
              "synthesis": "Overall assessment...",
              "recommendation": "INTERVIEW|CONSIDER|REJECT"
            }
            """.formatted(
                context.getResumeText(),
                context.getMotivationLetter() != null ? context.getMotivationLetter() : "Not provided"
        );
    }
}