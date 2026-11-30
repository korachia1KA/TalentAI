package com.talentai.applicationservice.service;

import com.talentai.applicationservice.dto.ml.MLAllAnalysisResponse;
import com.talentai.applicationservice.entity.AnalyseML;
import com.talentai.applicationservice.entity.Candidature;

import java.util.List;
import java.util.UUID;
import com.talentai.applicationservice.dto.AnalyseMLDTO;

public interface AnalyseMLService {

    AnalyseML saveAnalyse(AnalyseML analyseML);

    List<AnalyseML> getAnalysesByCandidature(UUID candidatureId);

    AnalyseML getAnalyseByCandidatureAndModel(
            UUID candidatureId,
            String modelName
    );

    void deleteAnalyse(UUID analyseId);

    List<AnalyseML> saveAllAnalyses(Candidature candidature, MLAllAnalysisResponse response);

    List<AnalyseMLDTO> getAnalysesDTOByCandidature(UUID candidatureId);
}