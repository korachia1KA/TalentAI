// src/main/java/com/talentai/identity/service/EntrepriseService.java
package com.talentai.identity.service;

import com.talentai.identity.client.FileServiceClient;
import com.talentai.identity.dto.EntrepriseRequest;
import com.talentai.identity.dto.EntrepriseResponse;
import com.talentai.identity.dto.FileUploadResponse;
import com.talentai.identity.entity.Entreprise;
import com.talentai.identity.entity.Recruteur;
import com.talentai.identity.exception.DuplicateResourceException;
import com.talentai.identity.exception.ResourceNotFoundException;
import com.talentai.identity.mapper.EntrepriseMapper;
import com.talentai.identity.repository.EntrepriseRepository;
import com.talentai.identity.repository.RecruteurRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class EntrepriseService {

    private final EntrepriseRepository entrepriseRepository;
    private final RecruteurRepository recruteurRepository;  // ✅ Injecté
    private final FileServiceClient fileServiceClient;

    // ============================================================
    // CRUD
    // ============================================================

    @Transactional(readOnly = true)
    public List<EntrepriseResponse> getAllEntreprises() {
        return entrepriseRepository.findAll().stream()
                .map(EntrepriseMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public EntrepriseResponse getEntrepriseById(UUID id) {
        Entreprise entreprise = trouverOuLever(id);
        return EntrepriseMapper.toResponse(entreprise);
    }

    // ✅ NOUVELLE MÉTHODE - Récupérer l'entreprise par ID du recruteur
    @Transactional(readOnly = true)
    public EntrepriseResponse getEntrepriseByRecruteurId(UUID recruteurId) {
        log.info("🔍 Recherche de l'entreprise pour le recruteur: {}", recruteurId);
        
        Recruteur recruteur = recruteurRepository.findById(recruteurId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruteur non trouvé avec l'ID: " + recruteurId));
        
        if (recruteur.getEntreprise() == null) {
            throw new ResourceNotFoundException("Aucune entreprise associée à ce recruteur");
        }
        
        return EntrepriseMapper.toResponse(recruteur.getEntreprise());
    }

    @Transactional
    public EntrepriseResponse createEntreprise(EntrepriseRequest request) {
        log.info("📝 Création d'une entreprise: {}", request.getNom());

        if (entrepriseRepository.existsByNomIgnoreCase(request.getNom().trim())) {
            throw new DuplicateResourceException("Une entreprise avec ce nom existe déjà");
        }

        Entreprise entreprise = EntrepriseMapper.toEntity(request);
        entreprise.setVerifiee(false);
        
        Entreprise saved = entrepriseRepository.save(entreprise);
        log.info("✅ Entreprise créée avec ID: {}", saved.getId());
        
        return EntrepriseMapper.toResponse(saved);
    }

    @Transactional
    public EntrepriseResponse updateEntreprise(UUID id, EntrepriseRequest request) {
        log.info("✏️ Mise à jour de l'entreprise: {}", id);

        Entreprise entreprise = trouverOuLever(id);

        if (!entreprise.getNom().equalsIgnoreCase(request.getNom().trim())
                && entrepriseRepository.existsByNomIgnoreCase(request.getNom().trim())) {
            throw new DuplicateResourceException("Une entreprise avec ce nom existe déjà");
        }

        EntrepriseMapper.updateEntity(entreprise, request);
        Entreprise updated = entrepriseRepository.save(entreprise);
        log.info("✅ Entreprise mise à jour: {}", updated.getId());
        
        return EntrepriseMapper.toResponse(updated);
    }

    @Transactional
    public void deleteEntreprise(UUID id) {
        log.info("🗑️ Suppression de l'entreprise: {}", id);
        Entreprise entreprise = trouverOuLever(id);
        
        // Supprimer le logo si présent
        if (entreprise.getLogoFileId() != null) {
            try {
                fileServiceClient.deleteFile(entreprise.getLogoFileId());
            } catch (Exception e) {
                log.warn("⚠️ Impossible de supprimer le logo: {}", e.getMessage());
            }
        }
        
        entrepriseRepository.delete(entreprise);
        log.info("✅ Entreprise supprimée: {}", id);
    }

    // ============================================================
    // LOGO
    // ============================================================

    @Transactional
    public EntrepriseResponse uploadLogo(UUID entrepriseId, MultipartFile logo) {
        log.info("📤 Upload du logo pour l'entreprise: {}", entrepriseId);

        Entreprise entreprise = trouverOuLever(entrepriseId);

        // Supprimer l'ancien logo s'il existe
        if (entreprise.getLogoFileId() != null) {
            try {
                fileServiceClient.deleteFile(entreprise.getLogoFileId());
            } catch (Exception e) {
                log.warn("⚠️ Impossible de supprimer l'ancien logo: {}", e.getMessage());
            }
        }

        // Upload du nouveau logo
        FileUploadResponse response = fileServiceClient.uploadFile(
                logo,
                "LOGO_ENTREPRISE",
                entrepriseId
        );

        entreprise.setLogoUrl(response.getUrl());
        entreprise.setLogoFileId(response.getId());

        Entreprise saved = entrepriseRepository.save(entreprise);
        log.info("✅ Logo uploadé pour l'entreprise: {}", entrepriseId);
        
        return EntrepriseMapper.toResponse(saved);
    }

    @Transactional
    public void deleteLogo(UUID entrepriseId) {
        log.info("🗑️ Suppression du logo pour l'entreprise: {}", entrepriseId);

        Entreprise entreprise = trouverOuLever(entrepriseId);

        if (entreprise.getLogoFileId() != null) {
            try {
                fileServiceClient.deleteFile(entreprise.getLogoFileId());
            } catch (Exception e) {
                log.warn("⚠️ Impossible de supprimer le logo: {}", e.getMessage());
            }
        }

        entreprise.setLogoUrl(null);
        entreprise.setLogoFileId(null);
        entrepriseRepository.save(entreprise);
        
        log.info("✅ Logo supprimé pour l'entreprise: {}", entrepriseId);
    }

    // ============================================================
    // UTILITAIRES
    // ============================================================

    private Entreprise trouverOuLever(UUID id) {
        return entrepriseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Entreprise non trouvée avec l'ID: " + id));
    }
}