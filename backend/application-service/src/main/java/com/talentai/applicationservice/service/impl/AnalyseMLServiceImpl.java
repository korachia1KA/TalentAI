package com.talentai.applicationservice.service.impl;

import com.talentai.applicationservice.dto.AnalyseMLDTO;
import com.talentai.applicationservice.dto.ml.MLAllAnalysisResponse;
import com.talentai.applicationservice.dto.ml.MLAnalysisResponse;
import com.talentai.applicationservice.entity.AnalyseML;
import com.talentai.applicationservice.entity.Candidature;
import com.talentai.applicationservice.repository.AnalyseMLRepository;
import com.talentai.applicationservice.service.AnalyseMLService;
import com.talentai.applicationservice.mapper.AnalyseMLMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class AnalyseMLServiceImpl implements AnalyseMLService {

    private final AnalyseMLRepository analyseMLRepository;

    private final AnalyseMLMapper analyseMLMapper;

    @Override
    public AnalyseML saveAnalyse(AnalyseML analyseML) {

        if (analyseML == null) {
            throw new IllegalArgumentException(
                    "L'analyse ML ne peut pas être null."
            );
        }

        if (analyseML.getCandidature() == null) {
            throw new IllegalArgumentException(
                    "La candidature est obligatoire."
            );
        }

        if (analyseML.getModelName() == null
                || analyseML.getModelName().isBlank()) {
            throw new IllegalArgumentException(
                    "Le nom du modèle est obligatoire."
            );
        }

        return analyseMLRepository.save(analyseML);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AnalyseML> getAnalysesByCandidature(
            UUID candidatureId
    ) {

        if (candidatureId == null) {
            throw new IllegalArgumentException(
                    "L'identifiant de la candidature est obligatoire."
            );
        }

        return analyseMLRepository
                .findByCandidatureId(candidatureId);
    }

    @Override
    @Transactional(readOnly = true)
    public AnalyseML getAnalyseByCandidatureAndModel(
            UUID candidatureId,
            String modelName
    ) {

        if (candidatureId == null) {
            throw new IllegalArgumentException(
                    "L'identifiant de la candidature est obligatoire."
            );
        }

        if (modelName == null || modelName.isBlank()) {
            throw new IllegalArgumentException(
                    "Le nom du modèle est obligatoire."
            );
        }

        return analyseMLRepository
                .findByCandidatureIdAndModelName(
                        candidatureId,
                        modelName
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Analyse ML introuvable pour la candidature "
                                        + candidatureId
                                        + " avec le modèle "
                                        + modelName
                        )
                );
    }

    @Override
    public void deleteAnalyse(UUID analyseId) {

        if (analyseId == null) {
            throw new IllegalArgumentException(
                    "L'identifiant de l'analyse est obligatoire."
            );
        }

        if (!analyseMLRepository.existsById(analyseId)) {
            throw new RuntimeException(
                    "Analyse ML introuvable : " + analyseId
            );
        }

        analyseMLRepository.deleteById(analyseId);
    }

    @Override
    @Transactional
    public List<AnalyseML> saveAllAnalyses(Candidature candidature, MLAllAnalysisResponse response) {
        if (response == null || response.getResults() == null) {
            return Collections.emptyList();
        }
        List<AnalyseML> analyses = new ArrayList<>();
        for (Map.Entry<String, MLAnalysisResponse> entry : response.getResults().entrySet()) {
            String modelName = entry.getKey();
            MLAnalysisResponse modelResult = entry.getValue();
            AnalyseML newAnalyse = analyseMLMapper.toEntity(candidature, modelName, modelResult);

            Optional<AnalyseML> existingOpt = analyseMLRepository.findByCandidatureIdAndModelName(candidature.getId(), modelName);
            if (existingOpt.isPresent()) {
                AnalyseML existing = existingOpt.get();
                // Recopier tous les champs
                existing.setPrediction(newAnalyse.getPrediction());
                existing.setProbabilityNoMatch(newAnalyse.getProbabilityNoMatch());
                existing.setProbabilityMatch(newAnalyse.getProbabilityMatch());
                existing.setShortlisted(newAnalyse.getShortlisted());
                existing.setShapFactors(newAnalyse.getShapFactors());
                existing.setShapExplanation(newAnalyse.getShapExplanation());
                existing.setLimeFactors(newAnalyse.getLimeFactors());
                existing.setLimeExplanation(newAnalyse.getLimeExplanation());
                existing.setDateExecution(newAnalyse.getDateExecution());
                existing.setModelVersion(newAnalyse.getModelVersion());
                analyses.add(analyseMLRepository.save(existing));
            } else {
                analyses.add(analyseMLRepository.save(newAnalyse));
            }
        }
        return analyses;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AnalyseMLDTO> getAnalysesDTOByCandidature(UUID candidatureId) {
        if (candidatureId == null) {
            throw new IllegalArgumentException(
                    "L'identifiant de la candidature est obligatoire."
            );
        }

        return analyseMLRepository.findByCandidatureId(candidatureId)
                .stream()
                .map(a -> AnalyseMLDTO.builder()
                        .id(a.getId())
                        .modelName(a.getModelName())
                        .prediction(a.getPrediction())
                        .probabilityMatch(a.getProbabilityMatch())
                        .probabilityNoMatch(a.getProbabilityNoMatch())
                        .shortlisted(a.getShortlisted())
                        .shapExplanation(a.getShapExplanation())
                        .limeExplanation(a.getLimeExplanation())
                        .dateExecution(a.getDateExecution())
                        .build())
                .toList();
    }
}