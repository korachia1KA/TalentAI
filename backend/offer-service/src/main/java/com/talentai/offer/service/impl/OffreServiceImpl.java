package com.talentai.offer.service.impl;

import com.talentai.offer.dto.VueOffreStatistiqueDTO;
import com.talentai.offer.dto.request.CompetenceRequiseRequest;
import com.talentai.offer.dto.request.OffreRequest;
import com.talentai.offer.dto.response.OffreResponse;
import com.talentai.offer.dto.response.OffreVersionResponse;
import com.talentai.offer.entity.*;
import com.talentai.offer.entity.enums.StatutOffre;
import com.talentai.offer.event.OfferEvent;
import com.talentai.offer.exception.BadRequestException;
import com.talentai.offer.exception.ResourceNotFoundException;
import com.talentai.offer.mapper.OffreMapper;
import com.talentai.offer.mapper.OffreVersionMapper;
import com.talentai.offer.repository.*;
import com.talentai.offer.service.OffreService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.talentai.offer.dto.*;

import java.util.Optional;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class OffreServiceImpl implements OffreService {

    private final OffreRepository offreRepository;
    private final SecteurActiviteRepository secteurRepository;
    private final VilleRepository villeRepository;
    private final CompetenceRepository competenceRepository;
    private final VueOffreRepository vueOffreRepository;
    private final OffreVersionRepository offreVersionRepository;
    private final OffreVersionMapper offreVersionMapper;
    private final KafkaTemplate<String, Object> kafkaTemplate;
// Dans OffreServiceImpl.java - AJOUTER CETTE MÉTHODE

    @Override
    @Transactional(readOnly = true)
    public List<VisiteurDTO> getVisiteursByOffre(UUID offreId) {
        log.info("👥 Récupération des visiteurs pour l'offre: {}", offreId);

        // Vérifier que l'offre existe
        Offre offre = offreRepository.findById(offreId)
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));

        List<Object[]> results = vueOffreRepository.findVisiteursByOffreId(offreId);
        List<VisiteurDTO> visiteurs = new ArrayList<>();

        for (Object[] row : results) {
            UUID utilisateurId = (UUID) row[0];
            LocalDateTime dateConsultation = (LocalDateTime) row[1];

            visiteurs.add(VisiteurDTO.builder()
                    .utilisateurId(utilisateurId)
                    .dateConsultation(dateConsultation)
                    .build());
        }

        return visiteurs;
    }

    // ============================================================
    // CONSULTER UNE OFFRE AVEC TRACKING DES VUES
    // ============================================================
    @Override
    public OffreResponse consulterOffre(UUID offreId, UUID utilisateurId) {
        Offre offre = offreRepository.findById(offreId)
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));

        // ✅ Vérifier si l'utilisateur a déjà vu cette offre
        boolean aDejaVu = vueOffreRepository.existsByOffreIdAndUtilisateurId(offreId, utilisateurId);

        if (!aDejaVu) {
            // ✅ Premier visionnage : enregistrer la vue
            enregistrerVue(offre, utilisateurId);
            log.info("👁️ Première vue enregistrée pour l'offre {} par l'utilisateur {}", offreId, utilisateurId);
            return OffreMapper.toResponse(offre);
        }

        // ✅ Vérifier la dernière vue de CET utilisateur
        Optional<LocalDateTime> derniereVueOpt = vueOffreRepository
                .findLastConsultationByOffreIdAndUtilisateurId(offreId, utilisateurId);

        if (derniereVueOpt.isPresent()) {
            LocalDateTime derniereVue = derniereVueOpt.get();
            LocalDateTime cinqMinutesAvant = LocalDateTime.now().minusMinutes(20);

            if (derniereVue.isBefore(cinqMinutesAvant)) {
                // ✅ Plus de 5 minutes : nouvelle vue
                enregistrerVue(offre, utilisateurId);
                log.info("👁️ Nouvelle vue après 5 min pour l'offre {} par l'utilisateur {}", offreId, utilisateurId);
            } else {
                log.debug("🔄 Vue ignorée - moins de 5 min pour l'utilisateur {}", utilisateurId);
            }
        }

        return OffreMapper.toResponse(offre);
    }

    private void enregistrerVue(Offre offre, UUID utilisateurId) {
        VueOffre vue = new VueOffre();
        vue.setUtilisateurId(utilisateurId);
        vue.setDateConsultation(LocalDateTime.now());
        vue.setOffre(offre);
        vueOffreRepository.save(vue);

        offre.setNombreVues(offre.getNombreVues() + 1);
        offreRepository.save(offre);
    }

    // ============================================================
    // STATISTIQUES DE VUES POUR RECRUTEUR
    // ============================================================
    @Override
    @Transactional(readOnly = true)
    public List<VueOffreStatistiqueDTO> getVuesStatistiquesByRecruteur(UUID recruteurId) {
        log.info("📊 Récupération des statistiques de vues pour le recruteur: {}", recruteurId);

        List<Object[]> results = vueOffreRepository.findVueStatistiquesByRecruteur(recruteurId);
        List<VueOffreStatistiqueDTO> stats = new ArrayList<>();

        for (Object[] row : results) {
            stats.add(VueOffreStatistiqueDTO.builder()
                    .offreId((UUID) row[0])
                    .titre((String) row[1])
                    .totalVues((Long) row[2])
                    .vuesUniques((Long) row[3])
                    .derniereConsultation((LocalDateTime) row[4])
                    .build());
        }

        return stats;
    }

    // ============================================================
    // CRÉER UNE OFFRE
    // ============================================================
    @Override
    public OffreResponse createOffre(OffreRequest request) {
        SecteurActivite secteur = secteurRepository.findById(request.getSecteurId())
                .orElseThrow(() -> new ResourceNotFoundException("Secteur introuvable"));

        if (!Boolean.TRUE.equals(secteur.getValidee())) {
            throw new BadRequestException("Ce secteur d'activité n'est pas encore validé.");
        }
        Ville ville = villeRepository.findById(request.getVilleId())
                .orElseThrow(() -> new ResourceNotFoundException("Ville introuvable"));

        if (!Boolean.TRUE.equals(ville.getValidee())) {
            throw new BadRequestException("Cette ville n'est pas encore validée.");
        }
        if (request.getSalaire() != null
                && request.getSalaire().getMontantMin() != null
                && request.getSalaire().getMontantMax() != null
                && request.getSalaire().getMontantMin()
                > request.getSalaire().getMontantMax()) {

            throw new BadRequestException("Le salaire minimum doit être inférieur au salaire maximum.");
        }
        Offre offre = OffreMapper.toEntity(request, secteur, ville);
        offre.setStatut(StatutOffre.BROUILLON);
        offre.setDateCreation(LocalDateTime.now());
        offre.setNombreVues(0);
        offre.setNombreCandidatures(0);

        offre = offreRepository.save(offre);

        if (request.getCompetences() != null && !request.getCompetences().isEmpty()) {

            List<OffreCompetenceRequise> competences = new ArrayList<>();

            for (CompetenceRequiseRequest compReq : request.getCompetences()) {

                Competence competence = competenceRepository.findById(compReq.getCompetenceId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException("Compétence introuvable."));

                if (!Boolean.TRUE.equals(competence.getValidee())) {
                    throw new BadRequestException("Cette compétence n'est pas encore validée.");
                }

                OffreCompetenceRequise ocr =
                        OffreMapper.toCompetenceRequiseEntity(
                                compReq,
                                offre,
                                competence
                        );

                competences.add(ocr);
            }

            offre.getCompetences().addAll(competences);
        }

        offre = offreRepository.save(offre);

        // ✅ PUBLIER ÉVÉNEMENT OFFRE CRÉÉE
        OfferEvent event = OfferEvent.builder()
                .offreId(offre.getId())
                .eventType("CREATED")
                .timestamp(LocalDateTime.now())
                .build();
        kafkaTemplate.send("offer.events", event);
        log.info("📤 Événement offre CREATED envoyé");

        return OffreMapper.toResponse(offre);
    }

    // ============================================================
    // MODIFIER UNE OFFRE
    // ============================================================
    @Override
    public OffreResponse updateOffre(UUID id, OffreRequest request) {

        Offre offre = offreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable."));

        if (offre.getStatut() == StatutOffre.SUPPRIMEE
                || offre.getStatut() == StatutOffre.EXPIREE) {
            throw new BadRequestException("Impossible de modifier une offre supprimée ou expirée.");
        }

        SecteurActivite secteur = secteurRepository.findById(request.getSecteurId())
                .orElseThrow(() -> new ResourceNotFoundException("Secteur introuvable."));
        if (!Boolean.TRUE.equals(secteur.getValidee())) {
            throw new BadRequestException("Ce secteur d'activité n'est pas encore validé.");
        }
        Ville ville = villeRepository.findById(request.getVilleId())
                .orElseThrow(() -> new ResourceNotFoundException("Ville introuvable."));
        if (!Boolean.TRUE.equals(ville.getValidee())) {
            throw new BadRequestException("Cette ville n'est pas encore validée.");
        }

        if (request.getSalaire() != null
                && request.getSalaire().getMontantMin() != null
                && request.getSalaire().getMontantMax() != null
                && request.getSalaire().getMontantMin()
                > request.getSalaire().getMontantMax()) {
            throw new BadRequestException("Le salaire minimum doit être inférieur au salaire maximum.");
        }

        OffreVersion version = new OffreVersion();
        version.setOffre(offre);
        version.setNumeroVersion(
                offreVersionRepository.findByOffreIdOrderByNumeroVersionDesc(id)
                        .stream()
                        .findFirst()
                        .map(v -> v.getNumeroVersion() + 1)
                        .orElse(1)
        );
        version.setTitreSnapshot(offre.getTitre());
        version.setDescriptionSnapshot(offre.getDescription());
        version.setDateModification(LocalDateTime.now());
        version.setModifiePar(request.getRecruteurId());
        version.setRaisonModification("Modification de l'offre");

        Salaire salaireActuel = offre.getSalaire();
        if (salaireActuel != null) {
            version.setSalaireMinSnapshot(salaireActuel.getMontantMin());
            version.setSalaireMaxSnapshot(salaireActuel.getMontantMax());
            version.setSalaireDeviseSnapshot(salaireActuel.getDevise());
            version.setSalairePeriodiciteSnapshot(salaireActuel.getPeriodicite());
            version.setSalaireNegociableSnapshot(salaireActuel.getNegociable());
        }
        version.setDateExpirationSnapshot(offre.getDateExpiration());
        version.setUrgenteSnapshot(offre.getUrgente());
        version.setNiveauExperienceSnapshot(offre.getNiveauExperience());
        version.setNiveauEtudeSnapshot(offre.getNiveauEtude());
        version.setTypeContratSnapshot(offre.getTypeContrat());
        version.setModeTravailSnapshot(offre.getModeTravail());

        offreVersionRepository.save(version);

        OffreMapper.updateEntity(offre, request, secteur, ville);

        offre.getCompetences().clear();
        if (request.getCompetences() != null && !request.getCompetences().isEmpty()) {
            List<OffreCompetenceRequise> competences = new ArrayList<>();
            for (CompetenceRequiseRequest compReq : request.getCompetences()) {
                Competence competence = competenceRepository.findById(compReq.getCompetenceId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException("Compétence introuvable."));
                if (!Boolean.TRUE.equals(competence.getValidee())) {
                    throw new BadRequestException("Cette compétence n'est pas encore validée.");
                }
                OffreCompetenceRequise ocr = OffreMapper.toCompetenceRequiseEntity(
                        compReq,
                        offre,
                        competence
                );
                competences.add(ocr);
            }
            offre.getCompetences().addAll(competences);
        }

        offre = offreRepository.save(offre);

        return OffreMapper.toResponse(offre);
    }

    // ============================================================
    // RÉCUPÉRER UNE OFFRE PAR ID (SANS TRACKING)
    // ============================================================
    @Override
    public OffreResponse getOffreById(UUID id) {
        Offre offre = offreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));
        return OffreMapper.toResponse(offre);
    }

    // ============================================================
    // SUPPRIMER UNE OFFRE
    // ============================================================
    @Override
    public void deleteOffre(UUID id) {
        Offre offre = offreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));
        offre.setStatut(StatutOffre.SUPPRIMEE);
        offreRepository.save(offre);

        OfferEvent event = OfferEvent.builder()
                .offreId(id)
                .eventType("DELETED")
                .timestamp(LocalDateTime.now())
                .build();
        kafkaTemplate.send("offer.events", event);
        log.info("📤 Événement offre DELETED envoyé");
    }

    // ============================================================
    // LISTER TOUTES LES OFFRES
    // ============================================================
    @Override
    public List<OffreResponse> getAllOffres() {
        return offreRepository.findAll().stream()
                .filter(o -> o.getStatut() != StatutOffre.SUPPRIMEE)
                .map(OffreMapper::toResponse)
                .toList();
    }

    // ============================================================
    // ACTIVER UNE OFFRE
    // ============================================================
    @Override
    public OffreResponse activerOffre(UUID id) {
        Offre offre = offreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));
        if (offre.getStatut() == StatutOffre.SUPPRIMEE || offre.getStatut() == StatutOffre.EXPIREE) {
            throw new BadRequestException("Impossible d'activer une offre supprimée ou expirée");
        }
        offre.setStatut(StatutOffre.ACTIVE);
        OffreResponse response = OffreMapper.toResponse(offreRepository.save(offre));

        OfferEvent event = OfferEvent.builder()
                .offreId(id)
                .eventType("ACTIVATED")
                .timestamp(LocalDateTime.now())
                .build();
        kafkaTemplate.send("offer.events", event);
        log.info("📤 Événement offre ACTIVATED envoyé");

        return response;
    }

    // ============================================================
    // SUSPENDRE UNE OFFRE
    // ============================================================
    @Override
    public OffreResponse suspendreOffre(UUID id) {
        Offre offre = offreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));
        if (offre.getStatut() == StatutOffre.SUPPRIMEE || offre.getStatut() == StatutOffre.EXPIREE) {
            throw new BadRequestException("Impossible de suspendre une offre supprimée ou expirée");
        }
        offre.setStatut(StatutOffre.SUSPENDUE);
        OffreResponse response = OffreMapper.toResponse(offreRepository.save(offre));

        OfferEvent event = OfferEvent.builder()
                .offreId(id)
                .eventType("SUSPENDED")
                .timestamp(LocalDateTime.now())
                .build();
        kafkaTemplate.send("offer.events", event);
        log.info("📤 Événement offre SUSPENDED envoyé");

        return response;
    }

    // ============================================================
    // EXPIRER UNE OFFRE
    // ============================================================
    @Override
    public OffreResponse expirerOffre(UUID id) {
        Offre offre = offreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));
        offre.setStatut(StatutOffre.EXPIREE);
        OffreResponse response = OffreMapper.toResponse(offreRepository.save(offre));

        OfferEvent event = OfferEvent.builder()
                .offreId(id)
                .eventType("EXPIRED")
                .timestamp(LocalDateTime.now())
                .build();
        kafkaTemplate.send("offer.events", event);
        log.info("📤 Événement offre EXPIRED envoyé");

        return response;
    }

    // ============================================================
    // RECHERCHER DES OFFRES
    // ============================================================
    @Override
    public List<OffreResponse> searchOffres(String titre, UUID villeId, UUID secteurId,
                                            UUID competenceId, UUID entrepriseId, StatutOffre statut) {
        return offreRepository.searchOffres(titre, villeId, secteurId, competenceId, entrepriseId, statut)
                .stream()
                .map(OffreMapper::toResponse)
                .toList();
    }

    // ============================================================
    // OFFRES PAR STATUT
    // ============================================================
    @Override
    public List<OffreResponse> getOffresByStatut(StatutOffre statut) {
        return offreRepository.findByStatut(statut).stream()
                .map(OffreMapper::toResponse)
                .toList();
    }

    // ============================================================
    // OFFRES ACTIVES
    // ============================================================
    @Override
    public List<OffreResponse> getOffresActives() {
        LocalDateTime now = LocalDateTime.now();
        return offreRepository.findByStatutAndDateExpirationAfter(StatutOffre.ACTIVE, now)
                .stream()
                .map(OffreMapper::toResponse)
                .toList();
    }

    // ============================================================
    // VERSIONS D'UNE OFFRE
    // ============================================================
    @Override
    public List<OffreVersionResponse> getVersions(UUID offreId) {
        offreRepository.findById(offreId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Offre introuvable."));

        return offreVersionRepository
                .findByOffreIdOrderByNumeroVersionDesc(offreId)
                .stream()
                .map(offreVersionMapper::toResponse)
                .toList();
    }
}