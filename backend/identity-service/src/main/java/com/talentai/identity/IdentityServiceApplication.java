package com.talentai.identity;

import com.talentai.identity.entity.Administrateur;
import com.talentai.identity.entity.enums.Role;
import com.talentai.identity.entity.enums.StatutCompte;
import com.talentai.identity.repository.UtilisateurRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;

@SpringBootApplication
@Slf4j
public class IdentityServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(IdentityServiceApplication.class, args);
    }

    @Bean
    public CommandLineRunner initAdmin(UtilisateurRepository utilisateurRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            String adminEmail = "abdelghafourkorachi9@gmail.com";

            if (!utilisateurRepository.existsByEmail(adminEmail)) {
                Administrateur admin = new Administrateur();
                admin.setEmail(adminEmail);
                admin.setMotDePasseHash(passwordEncoder.encode("Admin123!"));
                admin.setNom("Admin");
                admin.setPrenom("TalentAI");
                admin.setTelephone("0600000000");
                admin.setDateInscription(LocalDateTime.now());
                admin.setStatut(StatutCompte.ACTIF);
                admin.setRole(Role.ADMINISTRATEUR);
                admin.setEstActif(true);
                admin.setNiveauAcces("SUPER_ADMIN");

                utilisateurRepository.save(admin);
                log.info("✅ Compte admin créé : {}", adminEmail);
            } else {
                log.info("⏭️ Compte admin déjà existant : {}", adminEmail);
            }
        };
    }
}
