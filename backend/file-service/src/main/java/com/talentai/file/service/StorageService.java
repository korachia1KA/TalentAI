package com.talentai.file.service;

import org.springframework.web.multipart.MultipartFile;

public interface StorageService {
    String stocker(MultipartFile fichier, String nomStockage);
    byte[] charger(String nomStockage);
    void supprimer(String nomStockage);
}