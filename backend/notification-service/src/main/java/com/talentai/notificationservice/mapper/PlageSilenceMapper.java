package com.talentai.notificationservice.mapper;

import com.talentai.notificationservice.dto.PlageSilenceDTO;
import com.talentai.notificationservice.entity.PlageSilence;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface PlageSilenceMapper {

    PlageSilenceDTO toDTO(PlageSilence entity);

    List<PlageSilenceDTO> toDTOList(List<PlageSilence> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "utilisateurId", ignore = true)
    PlageSilence toEntity(PlageSilenceDTO dto);
}