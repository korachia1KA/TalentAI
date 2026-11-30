package com.talentai.notificationservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;
import lombok.extern.slf4j.Slf4j;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Entity
@Table(name = "templates_email")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(exclude = {"corpsHtml"})
@Slf4j
public class TemplateEmail {

    private static final Pattern VARIABLE_PATTERN = Pattern.compile("\\{\\{(.+?)}}");

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, unique = true)
    private TypeNotification type;

    @Column(nullable = false)
    private String sujet;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String corpsHtml;

    @ElementCollection
    @CollectionTable(name = "template_variables_requises",
            joinColumns = @JoinColumn(name = "template_id"))
    @Builder.Default
    private List<String> variablesRequises = new ArrayList<>();

    @Column(nullable = false)
    @Builder.Default
    private Boolean actif = true;

    @Column(nullable = false)
    @Builder.Default
    private String langue = "fr";

    /**
     * Remplace les variables {{variable}} du corpsHtml par leur valeur du contexte.
     * Ex : "Bonjour {{prenom}}" + {"prenom": "Sara"} -> "Bonjour Sara"
     */
    public String rendre(Map<String, Object> contexte) {
        if (contexte == null) {
            return corpsHtml;
        }
        Matcher matcher = VARIABLE_PATTERN.matcher(corpsHtml);
        StringBuilder resultat = new StringBuilder();
        while (matcher.find()) {
            String cle = matcher.group(1).trim();
            Object valeur = contexte.getOrDefault(cle, "");
            matcher.appendReplacement(resultat, Matcher.quoteReplacement(String.valueOf(valeur)));
        }
        matcher.appendTail(resultat);
        return resultat.toString();
    }
}