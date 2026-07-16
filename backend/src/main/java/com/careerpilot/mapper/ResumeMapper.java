package com.careerpilot.mapper;

import com.careerpilot.dto.response.ResumeDTO;
import com.careerpilot.entity.Resume;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ResumeMapper {

    @Mapping(target = "status", expression = "java(resume.getStatus().name())")
    ResumeDTO toDto(Resume resume);
}
