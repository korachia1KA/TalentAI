package com.talentai.applicationservice.client;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.UUID;

@Service
public class FileServiceClient {

    private final RestClient fileRestClient;

    public FileServiceClient(@Qualifier("fileRestClient") RestClient fileRestClient) {
        this.fileRestClient = fileRestClient;
    }

    public Resource downloadFile(UUID fileId) {
        byte[] content = fileRestClient
                .get()
                .uri("/api/v1/fichiers/{id}", fileId)
                .accept(MediaType.APPLICATION_OCTET_STREAM)
                .retrieve()
                .body(byte[].class);

        if (content == null || content.length == 0) {
            throw new RuntimeException("Fichier vide ou introuvable : " + fileId);
        }

        // Détection de l'extension à partir du contenu
        String extension = detectExtension(content);
        String fileName = "cv" + extension;

        return new ByteArrayResource(content) {
            @Override
            public String getFilename() {
                return fileName;
            }
        };
    }

    /**
     * Détecte l'extension d'un fichier à partir de ses premiers octets.
     * Supporte PDF, DOCX (ZIP), sinon retourne .txt par défaut.
     */
    private String detectExtension(byte[] content) {
        if (content.length >= 4) {
            // Signature PDF : %PDF
            if (content[0] == 0x25 && content[1] == 0x50 && content[2] == 0x44 && content[3] == 0x46) {
                return ".pdf";
            }
            // Signature ZIP (PK) : DOCX, XLSX, PPTX...
            if (content[0] == 0x50 && content[1] == 0x4B) {
                // On peut ajouter une vérification plus poussée
                // mais pour l'usage CV, on suppose DOCX
                return ".docx";
            }
        }
        // Par défaut : TXT
        return ".txt";
    }
}