package com.talentai.file.service;

import com.talentai.file.exception.StockageException;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;

@Service
@Slf4j  // ✅ AJOUTER CETTE ANNOTATION
public class LocalStorageService implements StorageService {

    @Value("${storage.location:C:/uploads}")
    private String storageLocation;

    private Path racine;

    @PostConstruct
    public void init() {
        this.racine = Paths.get(storageLocation).toAbsolutePath().normalize();
        try {
            Files.createDirectories(racine);
            log.info("✅ Dossier de stockage créé: {}", racine);
        } catch (IOException e) {
            throw new StockageException("Impossible de créer le dossier de stockage", e);
        }
    }

    @Override
    public String stocker(MultipartFile fichier, String nomStockage) {
        try {
            Path cible = racine.resolve(nomStockage).normalize();
            if (!cible.getParent().equals(racine)) {
                throw new SecurityException("Chemin de stockage non autorisé");
            }
            Files.copy(fichier.getInputStream(), cible, StandardCopyOption.REPLACE_EXISTING);
            log.info("✅ Fichier stocké: {}", cible);
            return nomStockage;
        } catch (IOException e) {
            throw new StockageException("Échec du stockage du fichier", e);
        }
    }

    @Override
    public byte[] charger(String nomStockage) {
        try {
            Path fichier = racine.resolve(nomStockage).normalize();
            return Files.readAllBytes(fichier);
        } catch (IOException e) {
            throw new StockageException("Fichier introuvable sur le disque : " + nomStockage, e);
        }
    }

    @Override
    public void supprimer(String nomStockage) {
        try {
            Path fichier = racine.resolve(nomStockage).normalize();
            Files.deleteIfExists(fichier);
            log.info("🗑️ Fichier supprimé: {}", fichier);
        } catch (IOException e) {
            throw new StockageException("Échec de la suppression du fichier", e);
        }
    }
}