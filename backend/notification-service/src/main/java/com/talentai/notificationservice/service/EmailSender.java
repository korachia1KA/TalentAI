package com.talentai.notificationservice.service;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class EmailSender {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.from}")
    private String adresseExpediteur;

    @Value("${spring.mail.from.nom:TalentAI}")
    private String nomExpediteur;

    /**
     * Envoie un email au format HTML (avec version texte brut generee automatiquement
     * en alternative, requise par la plupart des filtres anti-spam).
     */
    public boolean envoyer(String destinataire, String sujet, String corpsHtml) {
        return envoyer(destinataire, sujet, corpsHtml, null);
    }

    /**
     * Variante avec lien de desabonnement, ajoute comme header MIME "List-Unsubscribe".
     * Depuis 2024, Gmail (et Yahoo) exigent ce header pour tout email qui ressemble
     * a du bulk/marketing (boutons, mise en forme riche, plusieurs sections...).
     * Sans lui, Gmail classe beaucoup plus agressivement en spam, meme avec
     * SPF/DKIM valides.
     *
     * @param lienDesabonnement URL (https://...) ou adresse mailto:... . Peut etre null.
     */
    public boolean envoyer(String destinataire, String sujet, String corpsHtml, String lienDesabonnement) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            // "true" = multipart, necessaire pour joindre une alternative texte/HTML
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(adresseExpediteur, nomExpediteur);
            helper.setReplyTo(adresseExpediteur);
            helper.setTo(destinataire);
            helper.setSubject(sujet);
            // setText(texte, html) genere un multipart/alternative : le client mail
            // choisit la version HTML s'il la supporte, sinon la version texte.
            helper.setText(genererVersionTexte(corpsHtml), estHtml(corpsHtml) ? corpsHtml : envelopperEnHtml(corpsHtml));

            if (lienDesabonnement != null && !lienDesabonnement.isBlank()) {
                message.addHeader("List-Unsubscribe", "<" + lienDesabonnement + ">");
                if (lienDesabonnement.startsWith("http")) {
                    // Requis par Gmail/Yahoo pour le desabonnement en un clic (one-click)
                    message.addHeader("List-Unsubscribe-Post", "List-Unsubscribe=One-Click");
                }
            }

            mailSender.send(message);
            log.info("Email envoye avec succes a {}", destinataire);
            return true;
        } catch (Exception e) {
            log.error("Echec de l'envoi de l'email a {} : {}", destinataire, e.getMessage());
            return false;
        }
    }

    private boolean estHtml(String contenu) {
        return contenu != null && contenu.trim().matches("(?s).*<[a-zA-Z][^>]*>.*");
    }

    private String envelopperEnHtml(String contenuTexte) {
        String echappe = contenuTexte == null ? "" : contenuTexte
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\n", "<br/>");
        return "<html><body style=\"font-family:Arial,sans-serif;font-size:14px;color:#222;\">"
                + echappe + "</body></html>";
    }

    /**
     * Derive une version texte brut a partir du HTML pour l'alternative multipart.
     * Un email HTML sans version texte brut est un signal frequemment penalise
     * par les filtres anti-spam (Gmail, Outlook, etc.).
     */
    private String genererVersionTexte(String corpsHtml) {
        if (corpsHtml == null) {
            return "";
        }
        return corpsHtml
                .replaceAll("(?i)<br\\s*/?>", "\n")
                .replaceAll("(?i)</p>", "\n\n")
                .replaceAll("(?i)</div>", "\n")
                .replaceAll("<[^>]+>", "")
                .replace("&nbsp;", " ")
                .replace("&amp;", "&")
                .replace("&lt;", "<")
                .replace("&gt;", ">")
                .trim();
    }
}