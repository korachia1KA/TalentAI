package com.talentai.notificationservice.mapper;

import com.talentai.notificationservice.dto.PreferenceNotificationDTO;
import com.talentai.notificationservice.dto.PreferenceNotificationUpdateDTO;
import com.talentai.notificationservice.entity.PreferenceNotification;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface PreferenceNotificationMapper {

    PreferenceNotificationDTO toDTO(PreferenceNotification entity);

    List<PreferenceNotificationDTO> toDTOList(List<PreferenceNotification> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "utilisateurId", ignore = true)
    PreferenceNotification toEntity(PreferenceNotificationUpdateDTO dto);
}
