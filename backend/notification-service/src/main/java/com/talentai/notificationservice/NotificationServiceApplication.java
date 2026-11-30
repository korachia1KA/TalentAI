package com.talentai.notificationservice;

import com.talentai.notificationservice.entity.TemplateEmail;
import com.talentai.notificationservice.entity.TypeNotification;
import com.talentai.notificationservice.repository.TemplateEmailRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.util.List;

@SpringBootApplication
@EnableScheduling
@Slf4j
public class NotificationServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(NotificationServiceApplication.class, args);
    }

    @Bean
    public CommandLineRunner initTemplates(TemplateEmailRepository templateEmailRepository) {
        return args -> {
            log.info("Initialisation des templates d'email...");

            List<TemplateEmail> templatesToInsert = getTemplates();

            int insertedCount = 0;
            for (TemplateEmail template : templatesToInsert) {
                // ✅ VÉRIFIER SI LE TEMPLATE EXISTE DÉJÀ (même inactif)
                boolean exists = templateEmailRepository.findAll().stream()
                        .anyMatch(t -> t.getType() == template.getType());
                
                if (!exists) {
                    templateEmailRepository.save(template);
                    insertedCount++;
                    log.info("✅ Template créé : {}", template.getType());
                } else {
                    log.info("⏭️ Template déjà existant : {}", template.getType());
                }
            }

            log.info("✅ Initialisation terminée. {} template(s) ajouté(s).", insertedCount);
        };
    }

    private List<TemplateEmail> getTemplates() {
        String couleurPrincipale = "#2563EB";

        return List.of(

                // 1. Vérification d'email
                TemplateEmail.builder()
                        .type(TypeNotification.VERIFICATION_EMAIL)
                        .sujet("Vérification de votre adresse email")
                        .corpsHtml(enveloppe(couleurPrincipale, "Vérification d'email", """
                                <tr>
                                  <td style="padding:32px 40px 8px 40px;">
                                    <p style="margin:0 0 16px 0; font-size:16px; color:#1f2937;">Bonjour {{prenom}},</p>
                                    <p style="margin:0 0 24px 0; font-size:15px; line-height:1.6; color:#4b5563;">
                                      Merci de votre inscription sur TalentAI. Confirmez votre adresse email pour activer votre compte.
                                    </p>
                                  </td>
                                </tr>
                                <tr>
                                  <td align="center" style="padding:0 40px 28px 40px;">
                                    <a href="{{lienVerification}}" target="_blank"
                                       style="display:inline-block; background-color:%s; color:#ffffff; text-decoration:none;
                                              font-size:15px; font-weight:600; padding:13px 32px; border-radius:6px;">
                                      Vérifier mon email
                                    </a>
                                  </td>
                                </tr>
                                <tr>
                                  <td style="padding:0 40px 32px 40px;">
                                    <p style="margin:0; font-size:13px; color:#9ca3af;">
                                      Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email.
                                    </p>
                                  </td>
                                </tr>
                                """.formatted(couleurPrincipale)))
                        .variablesRequises(List.of("prenom", "lienVerification", "unsubscribe_link"))
                        .actif(true)
                        .langue("fr")
                        .build(),

                // 2. Réinitialisation de mot de passe
                TemplateEmail.builder()
                        .type(TypeNotification.RESET_MOT_DE_PASSE)
                        .sujet("Réinitialisation de votre mot de passe")
                        .corpsHtml(enveloppe("#DC2626", "Réinitialisation du mot de passe", """
                                <tr>
                                  <td style="padding:32px 40px 8px 40px;">
                                    <p style="margin:0 0 16px 0; font-size:16px; color:#1f2937;">Bonjour {{prenom}},</p>
                                    <p style="margin:0 0 24px 0; font-size:15px; line-height:1.6; color:#4b5563;">
                                      Vous avez demandé la réinitialisation de votre mot de passe TalentAI.
                                      Ce lien est valable <strong>10 minutes</strong>.
                                    </p>
                                  </td>
                                </tr>
                                <tr>
                                  <td align="center" style="padding:0 40px 28px 40px;">
                                    <a href="{{lienReinitialisation}}" target="_blank"
                                       style="display:inline-block; background-color:#DC2626; color:#ffffff; text-decoration:none;
                                              font-size:15px; font-weight:600; padding:13px 32px; border-radius:6px;">
                                      Réinitialiser mon mot de passe
                                    </a>
                                  </td>
                                </tr>
                                <tr>
                                  <td style="padding:0 40px 32px 40px;">
                                    <p style="margin:0; font-size:13px; color:#9ca3af;">
                                      Si vous n'êtes pas à l'origine de cette demande, ignorez cet email :
                                      votre mot de passe restera inchangé.
                                    </p>
                                  </td>
                                </tr>
                                """))
                        .variablesRequises(List.of("prenom", "lienReinitialisation", "unsubscribe_link"))
                        .actif(true)
                        .langue("fr")
                        .build(),

                // 3. Changement d'email
                TemplateEmail.builder()
                        .type(TypeNotification.CHANGEMENT_EMAIL)
                        .sujet("Confirmation du changement d'email")
                        .corpsHtml(enveloppe("#7C3AED", "Changement d'email", """
                                <tr>
                                  <td style="padding:32px 40px 8px 40px;">
                                    <p style="margin:0 0 16px 0; font-size:16px; color:#1f2937;">Bonjour {{prenom}},</p>
                                    <p style="margin:0 0 16px 0; font-size:15px; line-height:1.6; color:#4b5563;">
                                      Vous avez demandé à changer l'adresse email associée à votre compte TalentAI.
                                    </p>
                                    <table role="presentation" cellpadding="0" cellspacing="0"
                                           style="background-color:#f5f3ff; border:1px solid #e9d5ff; border-radius:8px; width:100%; margin:16px 0;">
                                      <tr>
                                        <td style="padding:16px 20px; font-size:14px; color:#4b5563;">
                                          <strong>Ancien email :</strong> {{ancienEmail}}<br>
                                          <strong>Nouvel email :</strong> {{nouvelEmail}}
                                        </td>
                                      </tr>
                                    </table>
                                    <p style="margin:0 0 24px 0; font-size:14px; color:#6b7280;">
                                      Cliquez sur le lien ci-dessous pour valider ce changement.
                                      Ce lien est valable <strong>24 heures</strong>.
                                    </p>
                                  </td>
                                </tr>
                                <tr>
                                  <td align="center" style="padding:0 40px 28px 40px;">
                                    <a href="{{lienVerification}}" target="_blank"
                                       style="display:inline-block; background-color:#7C3AED; color:#ffffff; text-decoration:none;
                                              font-size:15px; font-weight:600; padding:13px 32px; border-radius:6px;">
                                      Confirmer le changement
                                    </a>
                                  </td>
                                </tr>
                                <tr>
                                  <td style="padding:0 40px 32px 40px;">
                                    <p style="margin:0; font-size:13px; color:#9ca3af;">
                                      Si vous n'êtes pas à l'origine de cette demande, contactez immédiatement le support.
                                    </p>
                                  </td>
                                </tr>
                                """))
                        .variablesRequises(List.of("prenom", "ancienEmail", "nouvelEmail", "lienVerification", "unsubscribe_link"))
                        .actif(true)
                        .langue("fr")
                        .build(),

                // 4. Confirmation de candidature (CANDIDAT)
                TemplateEmail.builder()
                        .type(TypeNotification.CONFIRMATION_CANDIDATURE)
                        .sujet("Votre candidature a bien été envoyée")
                        .corpsHtml(enveloppe("#16A34A", "Candidature reçue", """
                                <tr>
                                  <td style="padding:32px 40px 8px 40px;">
                                    <p style="margin:0 0 16px 0; font-size:16px; color:#1f2937;">Bonjour {{prenom}},</p>
                                    <p style="margin:0 0 20px 0; font-size:15px; line-height:1.6; color:#4b5563;">
                                      Votre candidature pour le poste de <strong>{{poste}}</strong> chez <strong>{{entreprise}}</strong> a bien été reçue.
                                    </p>
                                  </td>
                                </tr>
                                <tr>
                                  <td style="padding:0 40px 24px 40px;">
                                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
                                           style="background-color:#f0fdf4; border-radius:8px; border:1px solid #dcfce7;">
                                      <tr>
                                        <td style="padding:16px 20px; font-size:14px; color:#166534;">
                                          <strong>Référence :</strong> {{reference}}<br>
                                          <strong>Date de réception :</strong> {{dateCandidature}}
                                        </td>
                                      </tr>
                                    </table>
                                  </td>
                                </tr>
                                <tr>
                                  <td style="padding:0 40px 32px 40px;">
                                    <p style="margin:0; font-size:14px; color:#6b7280;">
                                      Nous vous tiendrons informé de l'évolution de votre dossier depuis votre espace candidat.
                                    </p>
                                  </td>
                                </tr>
                                """))
                        .variablesRequises(List.of("prenom", "poste", "entreprise", "reference", "dateCandidature", "unsubscribe_link"))
                        .actif(true)
                        .langue("fr")
                        .build(),

                // 5. Nouveau recruteur - ENVOI AUX ADMINISTRATEURS
                TemplateEmail.builder()
                        .type(TypeNotification.NOUVEAU_RECRUTEUR)
                        .sujet("🆕 Nouveau recruteur inscrit sur TalentAI")
                        .corpsHtml(enveloppe("#7C3AED", "Nouveau recruteur", """
                                <tr>
                                  <td style="padding:32px 40px 8px 40px;">
                                    <p style="margin:0 0 16px 0; font-size:16px; color:#1f2937;">Bonjour Administrateur,</p>
                                    <p style="margin:0 0 8px 0; font-size:15px; line-height:1.6; color:#4b5563;">
                                      Un nouveau recruteur vient de s'inscrire sur TalentAI.
                                    </p>
                                    <table role="presentation" cellpadding="0" cellspacing="0"
                                           style="background-color:#f5f3ff; border-radius:8px; border:1px solid #e9d5ff; width:100%; margin:12px 0;">
                                      <tr>
                                        <td style="padding:14px 18px;">
                                          <div style="font-size:14px; color:#4b5563;">
                                            <strong>👤 Nom :</strong> {{nomRecruteur}}<br>
                                            <strong>📧 Email :</strong> {{emailRecruteur}}<br>
                                            <strong>🏢 Entreprise :</strong> {{entreprise}}<br>
                                            <strong>📅 Inscrit le :</strong> {{dateInscription}}
                                          </div>
                                        </td>
                                      </tr>
                                    </table>
                                    <p style="margin:12px 0 0 0; font-size:14px; color:#4b5563;">
                                      <strong>🎯 Action :</strong> Connectez-vous au panneau d'administration pour valider ce compte.
                                    </p>
                                  </td>
                                </tr>
                                <tr>
                                  <td align="center" style="padding:0 40px 28px 40px;">
                                    <a href="{{lienAdmin}}" target="_blank"
                                       style="display:inline-block; background-color:#7C3AED; color:#ffffff; text-decoration:none;
                                              font-size:15px; font-weight:600; padding:13px 32px; border-radius:6px;">
                                      👤 Gérer les utilisateurs
                                    </a>
                                  </td>
                                </tr>
                                """))
                        .variablesRequises(List.of(
                                "nomRecruteur",
                                "emailRecruteur",
                                "entreprise",
                                "dateInscription",
                                "lienAdmin",
                                "unsubscribe_link"
                        ))
                        .actif(true)
                        .langue("fr")
                        .build(),

                // 6. Changement de statut de candidature
                TemplateEmail.builder()
                        .type(TypeNotification.CHANGEMENT_STATUT_CANDIDATURE)
                        .sujet("Mise à jour de votre candidature")
                        .corpsHtml(enveloppe("#D97706", "Mise à jour de candidature", """
                                <tr>
                                  <td style="padding:32px 40px 8px 40px;">
                                    <p style="margin:0 0 16px 0; font-size:16px; color:#1f2937;">Bonjour {{prenom}},</p>
                                    <p style="margin:0 0 20px 0; font-size:15px; line-height:1.6; color:#4b5563;">
                                      Le statut de votre candidature pour le poste de <strong>{{poste}}</strong> a changé.
                                    </p>
                                  </td>
                                </tr>
                                <tr>
                                  <td align="center" style="padding:0 40px 24px 40px;">
                                    <table role="presentation" cellpadding="0" cellspacing="0"
                                           style="background-color:#fffbeb; border:1px solid #fde68a; border-radius:8px; width:100%;">
                                      <tr>
                                        <td align="center" style="padding:18px 20px;">
                                          <div style="font-size:12px; letter-spacing:0.5px; text-transform:uppercase; color:#92400e; margin-bottom:6px;">Nouveau statut</div>
                                          <div style="font-size:22px; font-weight:700; color:#92400e;">{{nouveauStatut}}</div>
                                          <div style="font-size:13px; color:#b45309; margin-top:6px;">Ancien statut : {{ancienStatut}}</div>
                                        </td>
                                      </tr>
                                    </table>
                                  </td>
                                </tr>
                                <tr>
                                  <td style="padding:0 40px 32px 40px;">
                                    <p style="margin:0; font-size:14px; color:#4b5563;">{{message}}</p>
                                  </td>
                                </tr>
                                """))
                        .variablesRequises(List.of("prenom", "poste", "nouveauStatut", "ancienStatut", "message", "unsubscribe_link"))
                        .actif(true)
                        .langue("fr")
                        .build(),

                // 7. Résultat IA disponible
                TemplateEmail.builder()
                        .type(TypeNotification.RESULTAT_ANALYSE_IA_DISPONIBLE)
                        .sujet("Analyse de votre candidature disponible")
                        .corpsHtml(enveloppe("#7C3AED", "Analyse disponible", """
                                <tr>
                                  <td style="padding:32px 40px 8px 40px;">
                                    <p style="margin:0 0 16px 0; font-size:16px; color:#1f2937;">Bonjour {{prenom}},</p>
                                    <p style="margin:0 0 20px 0; font-size:15px; line-height:1.6; color:#4b5563;">
                                      L'analyse de votre profil pour le poste de <strong>{{poste}}</strong> est terminée.
                                    </p>
                                  </td>
                                </tr>
                                <tr>
                                  <td align="center" style="padding:0 40px 24px 40px;">
                                    <table role="presentation" cellpadding="0" cellspacing="0"
                                           style="background-color:#faf5ff; border:1px solid #e9d5ff; border-radius:8px; width:100%;">
                                      <tr>
                                        <td align="center" style="padding:20px;">
                                          <div style="font-size:12px; letter-spacing:0.5px; text-transform:uppercase; color:#6b21a8;">Score de compatibilité</div>
                                          <div style="font-size:36px; font-weight:800; color:#6b21a8; margin-top:4px;">{{score}}%</div>
                                          <div style="font-size:13px; color:#7e22ce; margin-top:2px;">{{niveau}}</div>
                                        </td>
                                      </tr>
                                    </table>
                                  </td>
                                </tr>
                                <tr>
                                  <td style="padding:0 40px 32px 40px;">
                                    <p style="margin:0; font-size:14px; color:#6b7280;">
                                      Consultez votre espace pour voir le détail et les recommandations.
                                    </p>
                                  </td>
                                </tr>
                                """))
                        .variablesRequises(List.of("prenom", "poste", "score", "niveau", "unsubscribe_link"))
                        .actif(true)
                        .langue("fr")
                        .build(),

                // 8. NOUVELLE CANDIDATURE - ENVOI AU RECRUTEUR
                TemplateEmail.builder()
                        .type(TypeNotification.NOUVELLE_CANDIDATURE_RECRUTEUR)
                        .sujet("📩 Nouvelle candidature reçue pour {{poste}}")
                        .corpsHtml(enveloppe("#2563EB", "Nouvelle candidature", """
                                <tr>
                                  <td style="padding:32px 40px 8px 40px;">
                                    <p style="margin:0 0 16px 0; font-size:16px; color:#1f2937;">Bonjour {{prenomRecruteur}},</p>
                                    <p style="margin:0 0 8px 0; font-size:15px; line-height:1.6; color:#4b5563;">
                                      Un nouveau candidat a postulé à votre offre <strong>"{{poste}}"</strong>.
                                    </p>
                                    <table role="presentation" cellpadding="0" cellspacing="0"
                                           style="background-color:#f0fdf4; border-radius:8px; border:1px solid #dcfce7; width:100%; margin:12px 0;">
                                      <tr>
                                        <td style="padding:14px 18px;">
                                          <div style="font-size:14px; color:#166534;">
                                            <strong>👤 Candidat :</strong> {{prenomCandidat}} {{nomCandidat}}<br>
                                            <strong>📧 Email :</strong> {{emailCandidat}}<br>
                                            <strong>📅 Postulé le :</strong> {{dateCandidature}}
                                          </div>
                                        </td>
                                      </tr>
                                    </table>
                                    <p style="margin:12px 0 0 0; font-size:14px; color:#4b5563;">
                                      <strong>🎯 Prochaine étape :</strong> Consultez son dossier complet dans votre espace recruteur.
                                    </p>
                                  </td>
                                </tr>
                                <tr>
                                  <td align="center" style="padding:0 40px 28px 40px;">
                                    <a href="{{lienEspaceRecruteur}}" target="_blank"
                                       style="display:inline-block; background-color:#2563EB; color:#ffffff; text-decoration:none;
                                              font-size:15px; font-weight:600; padding:13px 32px; border-radius:6px;">
                                      📋 Voir la candidature
                                    </a>
                                  </td>
                                </tr>
                                <tr>
                                  <td style="padding:0 40px 32px 40px;">
                                    <p style="margin:0; font-size:13px; color:#9ca3af;">
                                      Une analyse IA sera disponible sous 24h pour vous aider dans votre évaluation.
                                    </p>
                                  </td>
                                </tr>
                                """))
                        .variablesRequises(List.of(
                                "prenomRecruteur",
                                "poste",
                                "prenomCandidat",
                                "nomCandidat",
                                "emailCandidat",
                                "dateCandidature",
                                "lienEspaceRecruteur",
                                "unsubscribe_link"
                        ))
                        .actif(true)
                        .langue("fr")
                        .build(),

                // 9. Confirmation d'inscription
                TemplateEmail.builder()
                        .type(TypeNotification.CONFIRMATION_INSCRIPTION)
                        .sujet("Votre compte TalentAI est actif")
                        .corpsHtml(enveloppe(couleurPrincipale, "Bienvenue sur TalentAI", """
                                <tr>
                                  <td style="padding:32px 40px 8px 40px;">
                                    <p style="margin:0 0 16px 0; font-size:16px; color:#1f2937;">Bonjour {{prenom}},</p>
                                    <p style="margin:0 0 24px 0; font-size:15px; line-height:1.6; color:#4b5563;">
                                      Votre compte est désormais actif. Vous pouvez vous connecter dès maintenant.
                                    </p>
                                  </td>
                                </tr>
                                <tr>
                                  <td align="center" style="padding:0 40px 28px 40px;">
                                    <a href="{{lienConnexion}}" target="_blank"
                                       style="display:inline-block; background-color:%s; color:#ffffff; text-decoration:none;
                                              font-size:15px; font-weight:600; padding:13px 32px; border-radius:6px;">
                                      Se connecter
                                    </a>
                                  </td>
                                </tr>
                                """.formatted(couleurPrincipale)))
                        .variablesRequises(List.of("prenom", "lienConnexion", "unsubscribe_link"))
                        .actif(true)
                        .langue("fr")
                        .build()
        );
    }

    private String enveloppe(String couleurEnTete, String titreEnTete, String contenuHtml) {
        return """
                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6; padding:24px 0;">
                  <tr>
                    <td align="center">
                      <table role="presentation" width="100%%" cellpadding="0" cellspacing="0"
                             style="max-width:520px; background-color:#ffffff; border-radius:10px; overflow:hidden; font-family:Arial,Helvetica,sans-serif;">
                        <tr>
                          <td style="background-color:%s; padding:22px 40px;">
                            <span style="color:#ffffff; font-size:18px; font-weight:700;">TalentAI</span>
                            <div style="color:rgba(255,255,255,0.85); font-size:13px; margin-top:2px;">%s</div>
                          </td>
                        </tr>
                        %s
                        <tr>
                          <td style="padding:20px 40px; border-top:1px solid #e5e7eb;">
                            <p style="margin:0; font-size:12px; color:#9ca3af; text-align:center;">
                              <a href="{{unsubscribe_link}}" style="color:#9ca3af; text-decoration:underline;">Se désabonner</a>
                              &nbsp;&bull;&nbsp;
                              <a href="mailto:support@talentai.com" style="color:#9ca3af; text-decoration:underline;">Contacter le support</a>
                            </p>
                            <p style="margin:8px 0 0 0; font-size:11px; color:#c4c9d1; text-align:center;">TalentAI</p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
                """.formatted(couleurEnTete, titreEnTete, contenuHtml);
    }
}