// src/main/java/com/talentai/applicationservice/service/EntretienService.java
package com.talentai.applicationservice.service;

import com.talentai.applicationservice.dto.*;
import com.talentai.applicationservice.entity.*;
import com.talentai.applicationservice.event.EntretienPlanifieEvent;
import com.talentai.applicationservice.repository.CandidatureRepository;
import com.talentai.applicationservice.repository.EntretienRepository;
import com.talentai.applicationservice.service.OffreClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class EntretienService {

    private final EntretienRepository entretienRepository;
    private final CandidatureRepository candidatureRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final OffreClient offreClient;

    // ============================================================
    // PLANIFIER UN ENTRETIEN
    // ============================================================
    public EntretienDTO planifierEntretien(PlanifierEntretienRequest request, UUID recruteurId, String token) {
        log.info("📅 Planification d'un entretien pour la candidature: {}", request.getCandidatureId());

        Candidature candidature = candidatureRepository.findById(request.getCandidatureId())
                .orElseThrow(() -> new RuntimeException("Candidature non trouvée"));

        // ✅ Vérifier que le recruteur est bien celui de l'offre
        boolean estProprietaire = offreClient.estProprietaire(candidature.getOffreId(), recruteurId, token);
        if (!estProprietaire) {
            log.error("❌ Recruteur non autorisé: recruteurId={}, offreId={}",
                    recruteurId, candidature.getOffreId());
            throw new RuntimeException("Vous n'êtes pas autorisé à planifier cet entretien");
        }

        // Vérifier qu'il n'y a pas déjà un entretien
        List<Entretien> existants = entretienRepository.findByCandidatIdAndOffreId(
                candidature.getCandidatId(),
                candidature.getOffreId()
        );
        if (!existants.isEmpty()) {
            throw new RuntimeException("Un entretien est déjà planifié pour cette candidature");
        }

        // Convertir String en Enum
        TypeEntretien typeEnum = convertToTypeEntretien(request.getType());

        Entretien entretien = Entretien.builder()
                .candidatureId(request.getCandidatureId())
                .offreId(candidature.getOffreId())
                .candidatId(candidature.getCandidatId())
                .recruteurId(recruteurId)
                .dateHeure(request.getDateHeure())
                .dureeMinutes(request.getDureeMinutes() != null ? request.getDureeMinutes() : 30)
                .type(typeEnum)
                .lieu(request.getLieu())
                .lienVideo(request.getLienVideo())
                .statut(StatutEntretien.PLANIFIE)
                .notesRecruteur(request.getNotesRecruteur())
                .rappelEnvoye(false)
                .build();

        Entretien saved = entretienRepository.save(entretien);

        // ❌ NE PAS CHANGER LE STATUT ICI - il est déjà ENTRETIEN
        // candidature.modifierStatut(StatutCandidature.ENTRETIEN);
        // candidatureRepository.save(candidature);

        log.info("✅ Entretien planifié avec ID: {}", saved.getId());

        // Publier événement Kafka
        try {
            EntretienPlanifieEvent event = EntretienPlanifieEvent.builder()
                    .entretienId(saved.getId())
                    .candidatureId(saved.getCandidatureId())
                    .candidatId(saved.getCandidatId())
                    .recruteurId(saved.getRecruteurId())
                    .offreId(saved.getOffreId())
                    .dateHeure(saved.getDateHeure())
                    .build();
            kafkaTemplate.send("entretien.planifie", event);
        } catch (Exception e) {
            log.warn("⚠️ Erreur lors de l'envoi de l'événement Kafka: {}", e.getMessage());
        }

        return mapToDTO(saved);
    }

    // ============================================================
    // RÉCUPÉRER LES ENTRETIENS
    // ============================================================

    public List<EntretienDTO> getEntretiensByCandidat(UUID candidatId) {
        log.info("📋 Récupération des entretiens pour le candidat: {}", candidatId);
        return entretienRepository.findByCandidatIdOrderByDateHeureAsc(candidatId)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    public List<EntretienDTO> getEntretiensByRecruteur(UUID recruteurId) {
        log.info("📋 Récupération des entretiens pour le recruteur: {}", recruteurId);
        return entretienRepository.findByRecruteurIdOrderByDateHeureAsc(recruteurId)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    public List<EntretienDTO> getEntretiensByFiltres(FiltreEntretienRequest filtres) {
        log.info("📋 Recherche d'entretiens avec filtres: {}", filtres);

        LocalDateTime debut = filtres.getDateDebut() != null ?
                filtres.getDateDebut().atStartOfDay() :
                LocalDateTime.now().minusMonths(1);

        LocalDateTime fin = filtres.getDateFin() != null ?
                filtres.getDateFin().atTime(23, 59, 59) :
                LocalDateTime.now().plusMonths(1);

        StatutEntretien statut = filtres.getStatut() != null ?
                StatutEntretien.valueOf(filtres.getStatut()) :
                null;

        return entretienRepository.findByFiltres(
                filtres.getCandidatId(),
                filtres.getRecruteurId(),
                filtres.getOffreId(),
                statut,
                debut,
                fin
        ).stream().map(this::mapToDTO).toList();
    }

    public EntretienDTO getEntretienById(UUID id) {
        Entretien entretien = entretienRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Entretien non trouvé"));
        return mapToDTO(entretien);
    }

    // ============================================================
    // MODIFIER UN ENTRETIEN
    // ============================================================

    public EntretienDTO modifierEntretien(UUID id, PlanifierEntretienRequest request, UUID recruteurId) {
        Entretien entretien = entretienRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Entretien non trouvé"));

        if (!entretien.getRecruteurId().equals(recruteurId)) {
            throw new RuntimeException("Vous n'êtes pas autorisé à modifier cet entretien");
        }

        // Convertir String en Enum
        TypeEntretien typeEnum = convertToTypeEntretien(request.getType());

        entretien.setDateHeure(request.getDateHeure());
        entretien.setDureeMinutes(request.getDureeMinutes() != null ? request.getDureeMinutes() : 30);
        entretien.setType(typeEnum);
        entretien.setLieu(request.getLieu());
        entretien.setLienVideo(request.getLienVideo());
        entretien.setNotesRecruteur(request.getNotesRecruteur());

        Entretien saved = entretienRepository.save(entretien);
        log.info("✅ Entretien modifié: {}", id);

        return mapToDTO(saved);
    }

    // ============================================================
    // CHANGER LE STATUT D'UN ENTRETIEN
    // ============================================================

    public EntretienDTO changerStatutEntretien(UUID id, ChangerStatutEntretienRequest request, UUID utilisateurId) {
        Entretien entretien = entretienRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Entretien non trouvé"));

        boolean isRecruteur = entretien.getRecruteurId().equals(utilisateurId);
        boolean isCandidat = entretien.getCandidatId().equals(utilisateurId);

        if (!isRecruteur && !isCandidat) {
            throw new RuntimeException("Vous n'êtes pas autorisé à modifier cet entretien");
        }

        if ((request.getStatut() == StatutEntretien.ANNULE || request.getStatut() == StatutEntretien.REPORTE) && !isRecruteur) {
            throw new RuntimeException("Seul le recruteur peut annuler ou reporter un entretien");
        }

        if (request.getStatut() == StatutEntretien.CONFIRME && !isCandidat) {
            throw new RuntimeException("Seul le candidat peut confirmer l'entretien");
        }

        entretien.setStatut(request.getStatut());
        if (request.getNotes() != null) {
            if (isCandidat) {
                entretien.setNotesCandidat(request.getNotes());
            } else {
                entretien.setNotesRecruteur(request.getNotes());
            }
        }

        Entretien saved = entretienRepository.save(entretien);
        log.info("✅ Statut de l'entretien {} changé en {}", id, request.getStatut());

        return mapToDTO(saved);
    }

    // ============================================================
    // ANNULER UN ENTRETIEN
    // ============================================================

    public void annulerEntretien(UUID id, UUID recruteurId) {
        Entretien entretien = entretienRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Entretien non trouvé"));

        if (!entretien.getRecruteurId().equals(recruteurId)) {
            throw new RuntimeException("Vous n'êtes pas autorisé à annuler cet entretien");
        }

        entretien.setStatut(StatutEntretien.ANNULE);
        entretienRepository.save(entretien);
        log.info("🗑️ Entretien annulé: {}", id);
    }

    // ============================================================
    // MÉTHODES UTILITAIRES - CONVERSION
    // ============================================================

    /**
     * Convertit une String en TypeEntretien Enum
     */
    private TypeEntretien convertToTypeEntretien(String type) {
        if (type == null || type.isEmpty()) {
            return TypeEntretien.VIDEO;
        }
        try {
            return TypeEntretien.valueOf(type.toUpperCase());
        } catch (IllegalArgumentException e) {
            log.warn("⚠️ Type d'entretien invalide: {}, utilisation de VIDEO par défaut", type);
            return TypeEntretien.VIDEO;
        }
    }

    // ============================================================
    // MAPPING
    // ============================================================

    private EntretienDTO mapToDTO(Entretien entretien) {
        return EntretienDTO.builder()
                .id(entretien.getId())
                .candidatureId(entretien.getCandidatureId())
                .offreId(entretien.getOffreId())
                .candidatId(entretien.getCandidatId())
                .recruteurId(entretien.getRecruteurId())
                .dateHeure(entretien.getDateHeure())
                .dureeMinutes(entretien.getDureeMinutes())
                .type(entretien.getType().name())
                .lieu(entretien.getLieu())
                .lienVideo(entretien.getLienVideo())
                .statut(entretien.getStatut())
                .notesRecruteur(entretien.getNotesRecruteur())
                .notesCandidat(entretien.getNotesCandidat())
                .rappelEnvoye(entretien.getRappelEnvoye())
                .dateCreation(entretien.getDateCreation())
                .dateModification(entretien.getDateModification())
                .build();
    }
}