package com.talentai.notificationservice.mapper;

import com.talentai.notificationservice.dto.TemplateEmailCreateDTO;
import com.talentai.notificationservice.dto.TemplateEmailDTO;
import com.talentai.notificationservice.entity.TemplateEmail;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface TemplateEmailMapper {

    TemplateEmailDTO toDTO(TemplateEmail entity);

    List<TemplateEmailDTO> toDTOList(List<TemplateEmail> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "actif", ignore = true)
    TemplateEmail toEntity(TemplateEmailCreateDTO dto);
}