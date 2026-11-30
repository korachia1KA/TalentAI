package com.talentai.file.service;

import com.talentai.file.dto.FichierResponseDTO;
import com.talentai.file.entity.Fichier;
import com.talentai.file.enums.TypeFichier;
import com.talentai.file.repository.FichierRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
@Transactional
public class FichierService {

    private final FichierRepository fichierRepository;

    @Value("${storage.location:C:/uploads}")
    private String uploadDir;

    public FichierResponseDTO stocker(MultipartFile file, TypeFichier typeFichier, UUID proprietaireId) {
        try {
            createUploadDirectory();
            
            String nomStockage = generateStorageFileName(file, typeFichier, proprietaireId);
            String cheminComplet = Paths.get(uploadDir, nomStockage).toString();
            
            Path chemin = Paths.get(cheminComplet);
            Files.copy(file.getInputStream(), chemin);
            
            Fichier fichier = new Fichier();
            fichier.setId(UUID.randomUUID());
            fichier.setNomOriginal(file.getOriginalFilename());
            fichier.setNomStockage(nomStockage);
            fichier.setTypeMime(file.getContentType());
            fichier.setTailleOctets(file.getSize());
            fichier.setTypeFichier(typeFichier);
            fichier.setProprietaireId(proprietaireId);
            fichier.setUrl(cheminComplet);
            fichier.setEstPrincipal(false);
            fichier.setEstParDefaut(false);
            fichier.setDateTeleversement(LocalDateTime.now());
            
            long count = fichierRepository.countByProprietaireIdAndTypeFichier(proprietaireId, typeFichier);
            if (count == 0) {
                if (typeFichier == TypeFichier.CV) {
                    fichier.setEstPrincipal(true);
                } else if (typeFichier == TypeFichier.LETTRE_MOTIVATION) {
                    fichier.setEstParDefaut(true);
                }
            }
            
            Fichier saved = fichierRepository.save(fichier);
            log.info("✅ Fichier stocké: {} pour l'utilisateur {}", nomStockage, proprietaireId);
            
            return mapToResponseDTO(saved);
            
        } catch (IOException e) {
            log.error("❌ Erreur lors du stockage du fichier: {}", e.getMessage());
            throw new RuntimeException("Erreur lors du stockage du fichier: " + e.getMessage());
        }
    }

    public FichierResponseDTO uploaderPhotoProfil(MultipartFile file, UUID proprietaireId) {
        List<Fichier> photos = fichierRepository.findByProprietaireIdAndTypeFichier(
                proprietaireId, TypeFichier.PHOTO_PROFIL);
        photos.forEach(this::supprimerPhysiquement);
        fichierRepository.deleteAll(photos);
        return stocker(file, TypeFichier.PHOTO_PROFIL, proprietaireId);
    }

    public FichierResponseDTO uploaderPhotoCouverture(MultipartFile file, UUID proprietaireId) {
        List<Fichier> photos = fichierRepository.findByProprietaireIdAndTypeFichier(
                proprietaireId, TypeFichier.PHOTO_COUVERTURE);
        photos.forEach(this::supprimerPhysiquement);
        fichierRepository.deleteAll(photos);
        return stocker(file, TypeFichier.PHOTO_COUVERTURE, proprietaireId);
    }

    public void setCvPrincipal(String fichierId) {
        try {
            UUID id = UUID.fromString(fichierId);
            Fichier fichier = fichierRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Fichier non trouvé: " + fichierId));
            
            UUID proprietaireId = fichier.getProprietaireId();
            
            fichierRepository.resetCvPrincipal(proprietaireId);
            
            fichier.setEstPrincipal(true);
            fichierRepository.save(fichier);
            
            log.info("✅ CV défini comme principal: {} pour l'utilisateur {}", fichierId, proprietaireId);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Format d'ID invalide: " + fichierId);
        }
    }

    public void unsetCvPrincipal(String fichierId) {
        try {
            UUID id = UUID.fromString(fichierId);
            Fichier fichier = fichierRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Fichier non trouvé: " + fichierId));
            
            fichier.setEstPrincipal(false);
            fichierRepository.save(fichier);
            
            log.info("✅ Statut principal retiré du CV: {}", fichierId);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Format d'ID invalide: " + fichierId);
        }
    }

    public void setLettreParDefaut(String fichierId) {
        try {
            UUID id = UUID.fromString(fichierId);
            Fichier fichier = fichierRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Fichier non trouvé: " + fichierId));
            
            UUID proprietaireId = fichier.getProprietaireId();
            
            fichierRepository.resetLettreParDefaut(proprietaireId);
            
            fichier.setEstParDefaut(true);
            fichierRepository.save(fichier);
            
            log.info("✅ Lettre définie comme par défaut: {} pour l'utilisateur {}", fichierId, proprietaireId);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Format d'ID invalide: " + fichierId);
        }
    }

    public void unsetLettreParDefaut(String fichierId) {
        try {
            UUID id = UUID.fromString(fichierId);
            Fichier fichier = fichierRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Fichier non trouvé: " + fichierId));
            
            fichier.setEstParDefaut(false);
            fichierRepository.save(fichier);
            
            log.info("✅ Statut par défaut retiré de la lettre: {}", fichierId);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Format d'ID invalide: " + fichierId);
        }
    }

    public FichierResponseDTO getCvPrincipalByUserId(UUID userId) {
        Fichier fichier = fichierRepository.findByProprietaireIdAndEstPrincipalTrue(userId)
                .orElseThrow(() -> new RuntimeException("Aucun CV principal trouvé pour l'utilisateur"));
        return mapToResponseDTO(fichier);
    }

    public FichierResponseDTO getLettreParDefautByUserId(UUID userId) {
        Fichier fichier = fichierRepository.findByProprietaireIdAndEstParDefautTrue(userId)
                .orElseThrow(() -> new RuntimeException("Aucune lettre par défaut trouvée pour l'utilisateur"));
        return mapToResponseDTO(fichier);
    }

    public FichierResponseDTO trouverParId(UUID id) {
        Fichier fichier = fichierRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Fichier non trouvé: " + id));
        return mapToResponseDTO(fichier);
    }

    public List<FichierResponseDTO> listerParProprietaire(UUID proprietaireId) {
        return fichierRepository.findByProprietaireId(proprietaireId)
                .stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public List<FichierResponseDTO> listerParProprietaireEtType(UUID proprietaireId, TypeFichier typeFichier) {
        List<Fichier> fichiers;
        
        if (typeFichier == TypeFichier.CV) {
            fichiers = fichierRepository.findCvsByUserId(proprietaireId, typeFichier);
        } else if (typeFichier == TypeFichier.LETTRE_MOTIVATION) {
            fichiers = fichierRepository.findLettresByUserId(proprietaireId, typeFichier);
        } else {
            fichiers = fichierRepository.findByProprietaireIdAndTypeFichier(proprietaireId, typeFichier);
        }
        
        return fichiers.stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public byte[] telecharger(UUID id) {
        Fichier fichier = fichierRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Fichier non trouvé: " + id));
        
        try {
            Path chemin = Paths.get(fichier.getUrl());
            return Files.readAllBytes(chemin);
        } catch (IOException e) {
            log.error("❌ Erreur lors du téléchargement: {}", e.getMessage());
            throw new RuntimeException("Erreur lors du téléchargement: " + e.getMessage());
        }
    }

    public void supprimer(UUID id) {
        Fichier fichier = fichierRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Fichier non trouvé: " + id));
        
        supprimerPhysiquement(fichier);
        fichierRepository.delete(fichier);
        log.info("🗑️ Fichier supprimé: {}", fichier.getNomStockage());
    }

    public void supprimerParProprietaire(UUID proprietaireId, TypeFichier typeFichier) {
        List<Fichier> fichiers = fichierRepository.findByProprietaireIdAndTypeFichier(proprietaireId, typeFichier);
        fichiers.forEach(this::supprimerPhysiquement);
        fichierRepository.deleteAll(fichiers);
        log.info("🗑️ {} fichiers supprimés pour l'utilisateur {}", fichiers.size(), proprietaireId);
    }

    private void supprimerPhysiquement(Fichier fichier) {
        try {
            Path chemin = Paths.get(fichier.getUrl());
            if (Files.exists(chemin)) {
                Files.delete(chemin);
            }
        } catch (IOException e) {
            log.warn("⚠️ Impossible de supprimer le fichier physique: {}", e.getMessage());
        }
    }

    private void createUploadDirectory() throws IOException {
        Path path = Paths.get(uploadDir);
        if (!Files.exists(path)) {
            Files.createDirectories(path);
            log.info("📁 Répertoire créé: {}", uploadDir);
        }
    }

    private String generateStorageFileName(MultipartFile file, TypeFichier typeFichier, UUID proprietaireId) {
        String originalFileName = file.getOriginalFilename();
        String extension = "";
        if (originalFileName != null && originalFileName.contains(".")) {
            extension = originalFileName.substring(originalFileName.lastIndexOf("."));
        }
        
        String prefix = typeFichier.name().toLowerCase();
        String timestamp = String.valueOf(System.currentTimeMillis());
        String uuid = UUID.randomUUID().toString().substring(0, 8);
        
        return String.format("%s_%s_%s_%s%s", 
                prefix, 
                proprietaireId.toString().substring(0, 8), 
                timestamp, 
                uuid,
                extension);
    }

   private FichierResponseDTO mapToResponseDTO(Fichier fichier) {
    return new FichierResponseDTO(
            fichier.getId(),                                    // UUID
            fichier.getNomOriginal(),                           // String
            fichier.getTypeMime(),                              // String
            fichier.getTailleOctets(),                          // Long
            fichier.getTypeFichier(),                           // TypeFichier
            fichier.getDateTeleversement(),                     // LocalDateTime
            fichier.getProprietaireId(),                        // UUID
            null,                                               // statutSecurite (null car on l'a enlevé)
            fichier.getEstPrincipal(),                          // Boolean
            fichier.getEstParDefaut(),                          // Boolean
            fichier.getUrl()                                    // String
    );
}
}