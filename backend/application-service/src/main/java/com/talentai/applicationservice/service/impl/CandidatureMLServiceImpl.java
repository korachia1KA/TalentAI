package com.talentai.applicationservice.service.impl;

import com.talentai.applicationservice.client.FileServiceClient;
import com.talentai.applicationservice.client.MLServiceClient;
import com.talentai.applicationservice.client.OfferServiceClient;
import com.talentai.applicationservice.dto.ml.MLAllAnalysisResponse;
import com.talentai.applicationservice.dto.offer.OffreMLResponse;
import com.talentai.applicationservice.entity.Candidature;
import com.talentai.applicationservice.entity.AnalyseML;
import com.talentai.applicationservice.repository.AnalyseMLRepository;
import com.talentai.applicationservice.repository.CandidatureRepository;
import com.talentai.applicationservice.service.AnalyseMLService;
import com.talentai.applicationservice.service.CandidatureMLService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class
CandidatureMLServiceImpl
        implements CandidatureMLService {

    private final CandidatureRepository candidatureRepository;
    private final FileServiceClient fileServiceClient;
    private final OfferServiceClient offerServiceClient;
    private final MLServiceClient mlServiceClient;
    private final AnalyseMLService analyseMLService;
    private final AnalyseMLRepository analyseMLRepository;


    @Override
    @Transactional
    public void analyserCandidature(UUID candidatureId) {

        log.info(
                "Début analyse ML candidature={}",
                candidatureId
        );

        List<AnalyseML> existantes = analyseMLRepository.findByCandidatureId(candidatureId);
        if (!existantes.isEmpty()) {
            log.info("Analyse ML déjà existante pour candidature={}, skip.", candidatureId);
            return;
        }

        // =====================================================
        // 1. RÉCUPÉRER CANDIDATURE
        // =====================================================

        Candidature candidature =
                candidatureRepository.findById(candidatureId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Candidature introuvable : "
                                                + candidatureId
                                )
                        );

        // =====================================================
        // 2. RÉCUPÉRER CV
        // =====================================================

        UUID cvId = candidature.getCvId();

        Resource cv = fileServiceClient.downloadFile(cvId);

        // =====================================================
        // 3. RÉCUPÉRER OFFRE
        // =====================================================

        UUID offreId = candidature.getOffreId();

        OffreMLResponse offre =
                offerServiceClient.getOffer(offreId);

        // =====================================================
        // 4. CONSTRUIRE JOB DESCRIPTION
        // =====================================================

        String jobDescription =
                construireJobDescription(offre);

        // =====================================================
        // 5. APPELER ML
        // =====================================================

        MLAllAnalysisResponse response =
                mlServiceClient.analyzeAll(
                        cv,
                        jobDescription
                );

        // =====================================================
        // 6. SAUVEGARDER LES 5 ANALYSES
        // =====================================================

        List<AnalyseML> analyses =
                analyseMLService.saveAllAnalyses(
                        candidature,
                        response
                );

        log.info(
                "Analyse ML terminée : {} modèles sauvegardés pour candidature={}",
                analyses.size(),
                candidatureId
        );
    }

    private String construireJobDescription(OffreMLResponse offre) {
        String titre = offre.getTitre() != null ? offre.getTitre() : "";
        String description = offre.getDescription() != null ? offre.getDescription() : "";
        String niveauExp = offre.getNiveauExperience() != null ? offre.getNiveauExperience() : "Non spécifié";
        String niveauEtude = offre.getNiveauEtude() != null ? offre.getNiveauEtude() : "Non spécifié";
        return """
            Titre : %s
            Description : %s
            Niveau d'expérience : %s
            Niveau d'études : %s
            """.formatted(titre, description, niveauExp, niveauEtude);
    }
}