// src/main/java/com/talentai/ai/analysis/service/FineTuningService.java

package com.talentai.ai.analysis.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.opencsv.CSVReader;
import com.opencsv.CSVReaderBuilder;
import com.opencsv.exceptions.CsvException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedWriter;
import java.io.File;
import java.io.FileReader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class FineTuningService {

    private final ObjectMapper objectMapper;

    @Value("${app.fine-tuning.data-path:./data/training}")
    private String dataPath;

    @Value("${app.fine-tuning.model-name:llama3.1:8b-finetuned}")
    private String modelName;

    @Value("${app.fine-tuning.epochs:3}")
    private int epochs;

    @Value("${app.fine-tuning.batch-size:4}")
    private int batchSize;

    @Value("${storage.location:C:/uploads}")
    private String uploadDir;

    private final Map<String, TrainingSession> trainingSessions = new ConcurrentHashMap<>();
    private boolean isModelActive = false;

    // ============================================================
    // COLONNES ATTENDUES DANS LE CSV
    // ============================================================
    private static final List<String> EXPECTED_COLUMNS = Arrays.asList(
            "resume_id", "resume_text", "resume_skills", "experience_years",
            "education_level", "projects", "certifications",
            "job_role", "required_skills", "job_experience_required", "job_description",
            "skill_match_score", "experience_match", "education_match",
            "final_score", "shortlisted", "similarity_score"
    );

    // ============================================================
    // STATUS
    // ============================================================
    public Map<String, Object> getFineTuningStatus() {
        List<Map<String, Object>> trainingData = prepareTrainingData();
        return Map.of(
                "enabled", true,
                "dataPath", dataPath,
                "modelName", modelName,
                "epochs", epochs,
                "batchSize", batchSize,
                "modelAvailable", isFineTunedModelAvailable(),
                "modelActive", isModelActive,
                "dataCount", trainingData.size(),
                "sessions", listTrainingSessions()
        );
    }

    // ============================================================
    // UPLOAD DATASET
    // ============================================================
    public Map<String, Object> uploadDataset(MultipartFile file) {
        log.info("📤 Saving uploaded dataset to: {}", uploadDir);

        try {
            File dir = new File(uploadDir);
            if (!dir.exists()) {
                dir.mkdirs();
                log.info("📁 Directory created: {}", uploadDir);
            }

            String timestamp = String.valueOf(System.currentTimeMillis());
            String fileName = "dataset_" + timestamp + ".csv";
            String filePath = uploadDir + "/" + fileName;

            File destFile = new File(filePath);
            file.transferTo(destFile);

            long fileSize = file.getSize();
            log.info("✅ Dataset saved: {} bytes at {}", fileSize, filePath);

            // ✅ Vérifier le format du fichier
            Map<String, Object> validation = validateDatasetFormat(filePath);
            if (!(boolean) validation.get("valid")) {
                return Map.of(
                        "success", false,
                        "error", validation.get("message"),
                        "details", validation.get("details")
                );
            }

            return Map.of(
                    "success", true,
                    "message", "Fichier uploadé avec succès dans C:/uploads",
                    "fileName", fileName,
                    "filePath", filePath,
                    "size", fileSize,
                    "sizeMB", String.format("%.2f MB", fileSize / (1024.0 * 1024.0)),
                    "columns", validation.get("columns")
            );

        } catch (Exception e) {
            log.error("❌ Failed to save dataset: {}", e.getMessage());
            return Map.of(
                    "success", false,
                    "error", e.getMessage()
            );
        }
    }

    // ============================================================
    // VALIDATION DU FORMAT CSV
    // ============================================================
    private Map<String, Object> validateDatasetFormat(String filePath) {
        try (CSVReader reader = new CSVReaderBuilder(new FileReader(filePath))
                .build()) {

            String[] header = reader.readNext();

            if (header == null || header.length == 0) {
                return Map.of(
                        "valid", false,
                        "message", "Le fichier CSV est vide",
                        "details", "Aucune ligne d'en-tête trouvée"
                );
            }

            log.info("📋 En-tête du CSV: {}", Arrays.toString(header));

            // ✅ Vérifier les colonnes attendues (au moins 3 principales)
            boolean hasResume = Arrays.stream(header).anyMatch(h -> h.trim().equalsIgnoreCase("resume_text"));
            boolean hasScore = Arrays.stream(header).anyMatch(h -> h.trim().equalsIgnoreCase("ats_score") ||
                    h.trim().equalsIgnoreCase("final_score") ||
                    h.trim().equalsIgnoreCase("skill_match_score"));
            boolean hasCategory = Arrays.stream(header).anyMatch(h -> h.trim().equalsIgnoreCase("category") ||
                    h.trim().equalsIgnoreCase("shortlisted"));

            if (!hasResume) {
                return Map.of(
                        "valid", false,
                        "message", "Colonne 'resume_text' manquante",
                        "details", "Le fichier doit contenir une colonne 'resume_text' avec le texte du CV",
                        "found", header
                );
            }

            if (!hasScore) {
                return Map.of(
                        "valid", false,
                        "message", "Colonne de score manquante",
                        "details", "Le fichier doit contenir 'ats_score', 'final_score' ou 'skill_match_score'",
                        "found", header
                );
            }

            // ✅ Compter les lignes pour avoir une idée
            List<String[]> rows = reader.readAll();
            int rowCount = rows.size();
            log.info("📊 {} lignes de données trouvées", rowCount);

            return Map.of(
                    "valid", true,
                    "message", "Format valide",
                    "columns", header,
                    "rowCount", rowCount,
                    "hasResume", hasResume,
                    "hasScore", hasScore,
                    "hasCategory", hasCategory
            );

        } catch (IOException | CsvException e) {
            log.error("❌ Erreur de validation: {}", e.getMessage());
            return Map.of(
                    "valid", false,
                    "message", "Erreur de lecture du fichier",
                    "details", e.getMessage()
            );
        }
    }

    // ============================================================
    // CHECK DATASET
    // ============================================================
    public Map<String, Object> checkDatasetExists() {
        File dir = new File(uploadDir);
        if (!dir.exists()) {
            return Map.of(
                    "exists", false,
                    "message", "Le dossier C:/uploads n'existe pas"
            );
        }

        File[] files = dir.listFiles((d, name) -> name.startsWith("dataset_") && name.endsWith(".csv"));

        if (files == null || files.length == 0) {
            return Map.of(
                    "exists", false,
                    "message", "Aucun dataset trouvé dans C:/uploads"
            );
        }

        File latestFile = files[0];
        for (File f : files) {
            if (f.lastModified() > latestFile.lastModified()) {
                latestFile = f;
            }
        }

        return Map.of(
                "exists", true,
                "fileName", latestFile.getName(),
                "filePath", latestFile.getAbsolutePath(),
                "size", latestFile.length(),
                "sizeMB", String.format("%.2f MB", latestFile.length() / (1024.0 * 1024.0)),
                "lastModified", latestFile.lastModified()
        );
    }

    // ============================================================
    // PREPARE DATA - Adapté au nouveau format
    // ============================================================
    public Map<String, Object> prepareData() {
        log.info("📊 Preparing training data from C:/uploads");

        try {
            Path dataDir = Paths.get(dataPath);
            if (!Files.exists(dataDir)) {
                Files.createDirectories(dataDir);
                log.info("📁 Created directory: {}", dataPath);
            }

            File uploadDirFile = new File(uploadDir);
            if (!uploadDirFile.exists()) {
                return Map.of(
                        "message", "Le dossier C:/uploads n'existe pas",
                        "count", 0,
                        "data", List.of()
                );
            }

            File[] files = uploadDirFile.listFiles((d, name) -> name.startsWith("dataset_") && name.endsWith(".csv"));
            if (files == null || files.length == 0) {
                return Map.of(
                        "message", "Aucun dataset trouvé dans C:/uploads",
                        "count", 0,
                        "data", List.of()
                );
            }

            File latestFile = files[0];
            for (File f : files) {
                if (f.lastModified() > latestFile.lastModified()) {
                    latestFile = f;
                }
            }

            log.info("📄 Reading dataset from: {}", latestFile.getAbsolutePath());

            // ✅ Lire le CSV avec OpenCSV
            List<Map<String, Object>> trainingData = new ArrayList<>();
            Map<String, String> columnMapping = new HashMap<>();

            try (CSVReader reader = new CSVReaderBuilder(new FileReader(latestFile))
                    .build()) {

                // ✅ Lire l'en-tête
                String[] header = reader.readNext();
                if (header == null) {
                    return Map.of(
                            "message", "Le fichier CSV est vide",
                            "count", 0,
                            "data", List.of()
                    );
                }

                // ✅ Créer un mapping des colonnes
                for (int i = 0; i < header.length; i++) {
                    String col = header[i].trim().toLowerCase();
                    columnMapping.put(col, String.valueOf(i));
                }

                log.info("📋 Colonnes trouvées: {}", columnMapping.keySet());

                // ✅ Identifier les colonnes principales
                String resumeCol = findColumn(columnMapping, "resume_text", "text", "resume");
                String scoreCol = findColumn(columnMapping, "ats_score", "final_score", "skill_match_score", "score");
                String categoryCol = findColumn(columnMapping, "category", "shortlisted", "recommendation");
                String skillsCol = findColumn(columnMapping, "resume_skills", "skills");
                String expCol = findColumn(columnMapping, "experience_years", "experience");
                String eduCol = findColumn(columnMapping, "education_level", "education");

                log.info("📌 Mapping: resume={}, score={}, category={}", resumeCol, scoreCol, categoryCol);

                List<String[]> rows = reader.readAll();
                log.info("📊 {} lignes de données trouvées", rows.size());

                int convertedCount = 0;
                for (String[] row : rows) {
                    if (row.length == 0) continue;

                    try {
                        // ✅ Extraire les données
                        String resume = getValue(row, resumeCol);
                        if (resume == null || resume.isEmpty()) continue;

                        String scoreStr = getValue(row, scoreCol);
                        String category = getValue(row, categoryCol);

                        // ✅ Construire l'entrée d'entraînement
                        Map<String, Object> entry = new HashMap<>();
                        entry.put("resume", resume);

                        // ✅ Construire une description de poste enrichie
                        StringBuilder jobDesc = new StringBuilder();

                        // Ajouter le rôle si disponible
                        String jobRole = getValue(row, findColumn(columnMapping, "job_role", "role"));
                        if (jobRole != null && !jobRole.isEmpty()) {
                            jobDesc.append("Job Role: ").append(jobRole).append(". ");
                        }

                        // Ajouter les compétences requises
                        String requiredSkills = getValue(row, findColumn(columnMapping, "required_skills", "skills_required"));
                        if (requiredSkills != null && !requiredSkills.isEmpty()) {
                            jobDesc.append("Required Skills: ").append(requiredSkills).append(". ");
                        }

                        // Ajouter l'expérience requise
                        String expRequired = getValue(row, findColumn(columnMapping, "job_experience_required", "exp_required"));
                        if (expRequired != null && !expRequired.isEmpty()) {
                            jobDesc.append("Experience Required: ").append(expRequired).append(" years. ");
                        }

                        // Ajouter la description du poste
                        String jobDescription = getValue(row, findColumn(columnMapping, "job_description", "description"));
                        if (jobDescription != null && !jobDescription.isEmpty()) {
                            jobDesc.append("Job Description: ").append(jobDescription);
                        }

                        // Si la description est vide, utiliser une description générique
                        if (jobDesc.length() == 0) {
                            jobDesc.append("Data Science / Machine Learning position requiring relevant skills and experience.");
                        }

                        entry.put("job", jobDesc.toString());

                        // ✅ Score (ATS ou final)
                        double score = 50.0;
                        if (scoreStr != null && !scoreStr.isEmpty()) {
                            try {
                                score = Double.parseDouble(scoreStr.trim());
                                // Si le score est entre 0 et 1, le mettre à l'échelle 0-100
                                if (score <= 1 && score >= 0) {
                                    score = score * 100;
                                }
                            } catch (NumberFormatException e) {
                                // Score invalide, utiliser la moyenne
                            }
                        }
                        entry.put("expectedScore", Math.round(score * 10) / 10.0);

                        // ✅ Recommandation basée sur le score ou la catégorie
                        String recommendation = "CONSIDER";
                        if (category != null && !category.isEmpty()) {
                            String cat = category.trim().toLowerCase();
                            if (cat.contains("strong") || cat.contains("good fit") || "1".equals(cat)) {
                                recommendation = "STRONG_INTERVIEW";
                            } else if (cat.contains("potential") || cat.contains("fit") || cat.contains("interview")) {
                                recommendation = "INTERVIEW";
                            } else if (cat.contains("consider")) {
                                recommendation = "CONSIDER";
                            } else if (cat.contains("review") || cat.contains("no fit") || "0".equals(cat)) {
                                recommendation = "REVIEW";
                            } else if (cat.contains("reject")) {
                                recommendation = "REJECT";
                            }
                        } else {
                            recommendation = convertScoreToRecommendation(score);
                        }
                        entry.put("expectedRecommendation", recommendation);

                        // ✅ Ajouter les compétences si disponibles
                        if (skillsCol != null) {
                            String skills = getValue(row, skillsCol);
                            if (skills != null && !skills.isEmpty()) {
                                entry.put("skills", skills);
                            }
                        }

                        // ✅ Ajouter l'expérience si disponible
                        if (expCol != null) {
                            String exp = getValue(row, expCol);
                            if (exp != null && !exp.isEmpty()) {
                                try {
                                    entry.put("experienceYears", Double.parseDouble(exp.trim()));
                                } catch (NumberFormatException e) {
                                    // Ignorer
                                }
                            }
                        }

                        // ✅ Ajouter le niveau d'éducation si disponible
                        if (eduCol != null) {
                            String edu = getValue(row, eduCol);
                            if (edu != null && !edu.isEmpty()) {
                                entry.put("educationLevel", edu.trim());
                            }
                        }

                        trainingData.add(entry);
                        convertedCount++;

                    } catch (Exception e) {
                        log.warn("⚠️ Erreur à la ligne {}: {}", convertedCount + 1, e.getMessage());
                    }
                }

                log.info("📊 Converted {} samples from CSV", trainingData.size());

                if (trainingData.isEmpty()) {
                    return Map.of(
                            "message", "Aucune donnée valide trouvée dans le fichier CSV",
                            "count", 0,
                            "data", List.of()
                    );
                }

                // ✅ Sauvegarder en JSONL
                String trainingFilePath = Paths.get(dataPath, "training_data.jsonl").toString();

                try (BufferedWriter writer = Files.newBufferedWriter(Paths.get(trainingFilePath))) {
                    for (Map<String, Object> data : trainingData) {
                        writer.write(objectMapper.writeValueAsString(data));
                        writer.newLine();
                    }
                    writer.flush();
                }

                long fileSize = Files.size(Paths.get(trainingFilePath));
                log.info("✅ File saved: {} bytes, {} samples", fileSize, trainingData.size());

                return Map.of(
                        "message", "Données préparées avec succès",
                        "count", trainingData.size(),
                        "source", latestFile.getName(),
                        "data", trainingData,
                        "columns", columnMapping.keySet()
                );

            } catch (IOException | CsvException e) {
                log.error("❌ Error reading CSV: {}", e.getMessage());
                return Map.of(
                        "message", "Erreur de lecture CSV: " + e.getMessage(),
                        "count", 0,
                        "data", List.of()
                );
            }

        } catch (Exception e) {
            log.error("❌ Failed to prepare data: {}", e.getMessage(), e);
            return Map.of(
                    "message", "Erreur: " + e.getMessage(),
                    "count", 0,
                    "data", List.of()
            );
        }
    }

    // ============================================================
    // MÉTHODES UTILITAIRES
    // ============================================================

    private String findColumn(Map<String, String> columnMapping, String... possibleNames) {
        for (String name : possibleNames) {
            String key = name.toLowerCase().trim();
            if (columnMapping.containsKey(key)) {
                return columnMapping.get(key);
            }
            // Vérifier aussi les correspondances partielles
            for (String colKey : columnMapping.keySet()) {
                if (colKey.contains(key) || key.contains(colKey)) {
                    return columnMapping.get(colKey);
                }
            }
        }
        return null;
    }

    private String getValue(String[] row, String indexStr) {
        if (indexStr == null) return null;
        try {
            int index = Integer.parseInt(indexStr);
            if (index < row.length) {
                String value = row[index];
                return value != null ? value.trim() : null;
            }
        } catch (NumberFormatException e) {
            // Ignorer
        }
        return null;
    }

    private String convertScoreToRecommendation(double score) {
        if (score >= 85) return "STRONG_INTERVIEW";
        if (score >= 70) return "INTERVIEW";
        if (score >= 50) return "CONSIDER";
        if (score >= 30) return "REVIEW";
        return "REJECT";
    }

    private List<Map<String, Object>> prepareTrainingData() {
        try {
            Path trainingFile = Paths.get(dataPath, "training_data.jsonl");
            if (!Files.exists(trainingFile)) {
                return new ArrayList<>();
            }

            List<Map<String, Object>> data = new ArrayList<>();
            List<String> lines = Files.readAllLines(trainingFile);
            for (String line : lines) {
                if (line.trim().isEmpty()) continue;
                try {
                    Map<String, Object> entry = objectMapper.readValue(line, Map.class);
                    data.add(entry);
                } catch (Exception e) {
                    log.warn("⚠️ Erreur de parsing: {}", e.getMessage());
                }
            }
            return data;
        } catch (Exception e) {
            log.error("❌ Erreur de préparation: {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    // ============================================================
    // GENERATE MODELFILES
    // ============================================================
    public Map<String, Object> generateModelfile() {
        try {
            List<Map<String, Object>> trainingData = prepareTrainingData();

            if (trainingData.isEmpty()) {
                return Map.of(
                        "success", false,
                        "error", "No training data available. Please prepare data first."
                );
            }

            Path dataDir = Paths.get(dataPath);
            if (!Files.exists(dataDir)) {
                Files.createDirectories(dataDir);
            }

            String trainingFilePath = dataPath + "/training_data.jsonl";
            String modelfile = generateModelfileContent(trainingFilePath, trainingData.size());
            String modelfilePath = dataPath + "/Modelfile";
            Files.write(Paths.get(modelfilePath), modelfile.getBytes());

            log.info("✅ Modelfile created at: {}", modelfilePath);

            return Map.of(
                    "success", true,
                    "modelfilePath", modelfilePath,
                    "trainingDataPath", trainingFilePath,
                    "samples", trainingData.size(),
                    "modelName", modelName
            );

        } catch (Exception e) {
            log.error("❌ Failed to generate Modelfile: {}", e.getMessage());
            return Map.of(
                    "success", false,
                    "error", e.getMessage()
            );
        }
    }

    private String generateModelfileContent(String trainingFile, int sampleCount) {
        return String.format("""
            FROM llama3.1:8b

            PARAMETER temperature 0.2
            PARAMETER top_p 0.9
            PARAMETER num_ctx 4096
            PARAMETER repeat_penalty 1.1

            SYSTEM \"\"\"You are an expert HR recruitment analyst specializing in resume screening.

            TASK:
            1. Analyze the candidate's resume against the job description
            2. Calculate a compatibility score (0-100)
            3. Identify matching and missing skills
            4. Provide a concise justification

            OUTPUT FORMAT (JSON only):
            {
              "score": 75.5,
              "matchingSkills": ["Skill1", "Skill2"],
              "missingSkills": ["Skill3", "Skill4"],
              "justification": "Detailed justification...",
              "summary": "Candidate summary...",
              "recommendation": "INTERVIEW|CONSIDER|REVIEW|REJECT",
              "confidenceLevel": "HIGH|MEDIUM|LOW"
            }

            RULES:
            - Score 85-100: STRONG_INTERVIEW
            - Score 70-84: INTERVIEW
            - Score 50-69: CONSIDER
            - Score 30-49: REVIEW
            - Score 0-29: REJECT
            \"\"\"

            # Training data: %s (%d samples)
            # Created: %s
            # Epochs: %d
            # Batch size: %d
            """,
                trainingFile,
                sampleCount,
                LocalDateTime.now(),
                epochs,
                batchSize
        );
    }

    // ============================================================
    // START FINE-TUNING, SESSIONS, MODEL MANAGEMENT
    // ============================================================
    // ... (les autres méthodes restent identiques)

    public Map<String, Object> startFineTuning() {
        log.info("🚀 Starting fine-tuning with model: {}", modelName);

        try {
            Map<String, Object> modelfileResult = generateModelfile();
            if (!(Boolean) modelfileResult.get("success")) {
                return modelfileResult;
            }

            String modelfilePath = (String) modelfileResult.get("modelfilePath");
            int samples = (int) modelfileResult.get("samples");

            String sessionId = UUID.randomUUID().toString();
            String command = String.format("ollama create %s -f %s", modelName, modelfilePath);

            TrainingSession session = TrainingSession.builder()
                    .sessionId(sessionId)
                    .modelName(modelName)
                    .status("STARTED")
                    .startTime(LocalDateTime.now())
                    .trainingDataPath(modelfilePath)
                    .samplesCount(samples)
                    .command(command)
                    .build();
            trainingSessions.put(sessionId, session);

            log.info("📋 Training session created: {}", sessionId);
            log.info("📋 Command: {}", command);

            executeTrainingInBackground(sessionId, command);

            return Map.of(
                    "success", true,
                    "sessionId", sessionId,
                    "modelName", modelName,
                    "command", command,
                    "message", "Fine-tuning started. Check logs for progress.",
                    "samples", samples,
                    "modelfilePath", modelfilePath
            );

        } catch (Exception e) {
            log.error("❌ Failed to start fine-tuning: {}", e.getMessage());
            return Map.of(
                    "success", false,
                    "error", e.getMessage()
            );
        }
    }

    private void executeTrainingInBackground(String sessionId, String command) {
        new Thread(() -> {
            try {
                TrainingSession session = trainingSessions.get(sessionId);
                if (session == null) return;

                session.setStatus("RUNNING");
                log.info("⏳ Training in progress for session: {}", sessionId);

                Process process = Runtime.getRuntime().exec(command);
                String output = new String(process.getInputStream().readAllBytes());
                String error = new String(process.getErrorStream().readAllBytes());

                int exitCode = process.waitFor();

                if (exitCode == 0) {
                    session.setStatus("COMPLETED");
                    session.setOutput(output);
                    log.info("✅ Training completed for session: {}", sessionId);
                } else {
                    session.setStatus("FAILED");
                    session.setError(error);
                    log.error("❌ Training failed for session: {}", sessionId);
                }

                session.setEndTime(LocalDateTime.now());
                trainingSessions.put(sessionId, session);

            } catch (Exception e) {
                TrainingSession session = trainingSessions.get(sessionId);
                if (session != null) {
                    session.setStatus("FAILED");
                    session.setError(e.getMessage());
                }
                log.error("❌ Training error: {}", e.getMessage());
            }
        }).start();
    }

    public Map<String, Object> getSessionStatus(String sessionId) {
        TrainingSession session = trainingSessions.get(sessionId);
        if (session == null) {
            return Map.of(
                    "success", false,
                    "message", "Session not found"
            );
        }

        return Map.of(
                "success", true,
                "sessionId", session.getSessionId(),
                "modelName", session.getModelName(),
                "status", session.getStatus(),
                "startTime", session.getStartTime(),
                "endTime", session.getEndTime(),
                "samples", session.getSamplesCount(),
                "output", session.getOutput(),
                "error", session.getError()
        );
    }

    public List<Map<String, Object>> listTrainingSessions() {
        List<Map<String, Object>> sessions = new ArrayList<>();
        for (TrainingSession session : trainingSessions.values()) {
            sessions.add(Map.of(
                    "sessionId", session.getSessionId(),
                    "modelName", session.getModelName(),
                    "status", session.getStatus(),
                    "startTime", session.getStartTime(),
                    "endTime", session.getEndTime(),
                    "samples", session.getSamplesCount()
            ));
        }
        return sessions;
    }

    public boolean isFineTunedModelAvailable() {
        try {
            Process process = Runtime.getRuntime().exec("ollama list");
            String output = new String(process.getInputStream().readAllBytes());
            return output.contains(modelName);
        } catch (Exception e) {
            return false;
        }
    }

    public Map<String, Object> toggleModel(boolean active) {
        this.isModelActive = active;
        log.info("🔄 Model toggled: {}", active ? "ACTIVE" : "INACTIVE");
        return Map.of(
                "success", true,
                "active", active,
                "modelName", modelName,
                "message", active ? "Modèle fine-tuné activé" : "Modèle fine-tuné désactivé"
        );
    }

    public Map<String, Object> createModel() {
        log.info("🔧 Creating fine-tuned model: {}", modelName);

        try {
            String modelfilePath = dataPath + "/Modelfile";

            if (!Files.exists(Paths.get(modelfilePath))) {
                return Map.of(
                        "success", false,
                        "error", "Modelfile not found. Please generate it first."
                );
            }

            String command = String.format("ollama create %s -f %s", modelName, modelfilePath);
            log.info("📋 Executing: {}", command);

            Process process = Runtime.getRuntime().exec(command);
            String output = new String(process.getInputStream().readAllBytes());
            String error = new String(process.getErrorStream().readAllBytes());

            int exitCode = process.waitFor();

            if (exitCode == 0) {
                log.info("✅ Model created successfully: {}", modelName);
                return Map.of(
                        "success", true,
                        "message", "Model created successfully",
                        "modelName", modelName,
                        "output", output
                );
            } else {
                log.error("❌ Model creation failed: {}", error);
                return Map.of(
                        "success", false,
                        "error", error
                );
            }

        } catch (Exception e) {
            log.error("❌ Failed to create model: {}", e.getMessage());
            return Map.of(
                    "success", false,
                    "error", e.getMessage()
            );
        }
    }

    // ============================================================
    // TRAINING SESSION DTO
    // ============================================================
    @lombok.Data
    @lombok.Builder
    public static class TrainingSession {
        private String sessionId;
        private String modelName;
        private String status;
        private LocalDateTime startTime;
        private LocalDateTime endTime;
        private String trainingDataPath;
        private int samplesCount;
        private String command;
        private String output;
        private String error;
    }
}