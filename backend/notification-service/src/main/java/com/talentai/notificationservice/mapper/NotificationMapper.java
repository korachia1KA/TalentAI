package com.talentai.notificationservice.mapper;

import com.talentai.notificationservice.dto.NotificationDTO;
import com.talentai.notificationservice.entity.Notification;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface NotificationMapper {

    @Mapping(target = "contenuRendu", source = "contenuRendu")
    NotificationDTO toDTO(Notification notification);
    List<NotificationDTO> toDTOList(List<Notification> notifications);
}
