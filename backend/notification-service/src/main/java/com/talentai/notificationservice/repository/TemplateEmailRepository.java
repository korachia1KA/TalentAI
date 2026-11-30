package com.talentai.notificationservice.repository;

import com.talentai.notificationservice.entity.TemplateEmail;
import com.talentai.notificationservice.entity.TypeNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TemplateEmailRepository extends JpaRepository<TemplateEmail, UUID> {

    Optional<TemplateEmail> findByTypeAndActifTrue(TypeNotification type);

    List<TemplateEmail> findAll();
}