package com.talentai.applicationservice.service;

import com.talentai.applicationservice.dto.*;

import java.util.List;
import java.util.UUID;

public interface CandidatureService {

    CandidatureDTO postuler(UUID candidatId, CandidatureCreateDTO dto);

    CandidatureDetailDTO getDetail(UUID candidatureId);

    List<CandidatureDTO> listerParOffre(UUID offreId, UUID recruteurId);

    List<CandidatureDTO> listerParCandidat(UUID candidatId);

    CandidatureDTO changerStatut(UUID candidatureId, UUID recruteurId, ChangerStatutDTO dto);
    AnalyseCompleteDTO getAnalyseComplete(UUID candidatureId);

    NoteInterneDTO ajouterNote(UUID candidatureId, UUID recruteurId, NoteInterneCreateDTO dto);
    // ============================================================
    // ✅ SAUVEGARDE DE LA RÉPONSE COMPLÈTE
    // ============================================================
    void sauvegarderReponseComplete(UUID candidatureId, AnalyseCompleteDTO reponse);
    // ✅ NOUVELLES MÉTHODES
    List<CandidatureDTO> getAllCandidatures();

    List<CandidatureDTO> getCandidaturesByCandidatId(UUID candidatId);
    void supprimerCandidature(UUID candidatureId, UUID utilisateurId);

    // ✅ SUPPRESSION


}