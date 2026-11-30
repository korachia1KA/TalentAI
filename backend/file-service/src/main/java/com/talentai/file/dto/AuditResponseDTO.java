package com.talentai.file.dto;

import com.talentai.file.enums.StatutSecurite;
import java.time.LocalDateTime;
import java.util.UUID;

public record AuditResponseDTO(
        UUID id,
        LocalDateTime dateVerification,
        StatutSecurite statut,
        String checksumSHA256
) {}