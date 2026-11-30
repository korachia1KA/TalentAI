package com.talentai.notificationservice.service;

import com.talentai.notificationservice.dto.TemplateEmailCreateDTO;
import com.talentai.notificationservice.dto.TemplateEmailDTO;
import com.talentai.notificationservice.entity.TemplateEmail;
import com.talentai.notificationservice.entity.TypeNotification;
import com.talentai.notificationservice.exception.TemplateIntrouvableException;
import com.talentai.notificationservice.mapper.TemplateEmailMapper;
import com.talentai.notificationservice.repository.TemplateEmailRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class TemplateEmailService {

    private final TemplateEmailRepository templateEmailRepository;
    private final TemplateEmailMapper mapper;

    public TemplateEmailDTO creer(TemplateEmailCreateDTO dto) {
        log.info("Création d'un template pour le type: {}", dto.getType());
        TemplateEmail entity = mapper.toEntity(dto);
        entity.setActif(true);
        TemplateEmail saved = templateEmailRepository.save(entity);
        log.info("Template créé avec l'id: {}", saved.getId());
        return mapper.toDTO(saved);
    }

    public TemplateEmailDTO modifier(UUID id, TemplateEmailCreateDTO dto) {
        log.info("Modification du template {} pour le type: {}", id, dto.getType());
        TemplateEmail existant = templateEmailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template non trouvé avec l'id: " + id));
        
        existant.setType(dto.getType());
        existant.setSujet(dto.getSujet());
        existant.setCorpsHtml(dto.getCorpsHtml());
        existant.setVariablesRequises(dto.getVariablesRequises());
        if (dto.getLangue() != null) {
            existant.setLangue(dto.getLangue());
        }
        
        TemplateEmail updated = templateEmailRepository.save(existant);
        log.info("Template {} modifié avec succès", id);
        return mapper.toDTO(updated);
    }

    @Transactional(readOnly = true)
    public List<TemplateEmailDTO> lister() {
        log.debug("Récupération de tous les templates");
        return mapper.toDTOList(templateEmailRepository.findAll());
    }

    @Transactional(readOnly = true)
    public TemplateEmailDTO getTemplate(UUID id) {
        log.debug("Récupération du template avec l'id: {}", id);
        TemplateEmail template = templateEmailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template non trouvé avec l'id: " + id));
        return mapper.toDTO(template);
    }

    @Transactional(readOnly = true)
    public TemplateEmailDTO getTemplateByType(TypeNotification type) {
        log.debug("Récupération du template pour le type: {}", type);
        TemplateEmail template = templateEmailRepository.findByTypeAndActifTrue(type)
                .orElseThrow(() -> new TemplateIntrouvableException(type));
        return mapper.toDTO(template);
    }

    @Transactional(readOnly = true)
    public TemplateEmail getTemplateActif(TypeNotification type) {
        log.debug("Récupération du template actif pour le type: {}", type);
        return templateEmailRepository.findByTypeAndActifTrue(type)
                .orElseThrow(() -> new TemplateIntrouvableException(type));
    }

    @Transactional(readOnly = true)
    public String rendreSujet(TypeNotification type, Map<String, Object> contexte) {
        TemplateEmail template = getTemplateActif(type);
        return template.getSujet();
    }

    @Transactional(readOnly = true)
    public String rendreCorps(TypeNotification type, Map<String, Object> contexte) {
        TemplateEmail template = getTemplateActif(type);
        return template.rendre(contexte);
    }

    public TemplateEmailDTO toggleActif(UUID id) {
        log.info("Toggle actif/inactif pour le template: {}", id);
        TemplateEmail existant = templateEmailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template non trouvé avec l'id: " + id));
        existant.setActif(!existant.getActif());
        TemplateEmail updated = templateEmailRepository.save(existant);
        log.info("Template {} est maintenant {}", id, updated.getActif() ? "actif" : "inactif");
        return mapper.toDTO(updated);
    }

    public void supprimer(UUID id) {
        log.info("Suppression du template: {}", id);
        if (!templateEmailRepository.existsById(id)) {
            throw new RuntimeException("Template non trouvé avec l'id: " + id);
        }
        templateEmailRepository.deleteById(id);
        log.info("Template {} supprimé avec succès", id);
    }

    public String renderPreview(String htmlContent, Map<String, Object> contexte) {
        log.debug("Génération de l'aperçu du template");
        if (contexte == null) {
            contexte = new HashMap<>();
        }
        
        // Ajouter des valeurs par défaut pour la prévisualisation
        contexte.putIfAbsent("prenom", "Jean Dupont");
        contexte.putIfAbsent("poste", "Développeur Java");
        contexte.putIfAbsent("entreprise", "TalentAI");
        contexte.putIfAbsent("reference", "REF-2024-001");
        contexte.putIfAbsent("dateCandidature", "15/01/2024");
        contexte.putIfAbsent("nouveauStatut", "Entretien");
        contexte.putIfAbsent("ancienStatut", "En attente");
        contexte.putIfAbsent("message", "Félicitations ! Votre candidature a été présélectionnée.");
        contexte.putIfAbsent("score", "85");
        contexte.putIfAbsent("niveau", "Très bon");
        contexte.putIfAbsent("lienVerification", "#");
        contexte.putIfAbsent("lienReinitialisation", "#");
        contexte.putIfAbsent("lienConnexion", "#");
        contexte.putIfAbsent("unsubscribe_link", "#");

        // Remplacer les variables dans le HTML
        TemplateEmail template = TemplateEmail.builder()
                .corpsHtml(htmlContent)
                .build();
        return template.rendre(contexte);
    }
}