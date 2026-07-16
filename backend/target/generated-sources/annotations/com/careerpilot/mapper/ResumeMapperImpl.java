package com.careerpilot.mapper;

import com.careerpilot.dto.response.ResumeDTO;
import com.careerpilot.entity.Resume;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-06-24T00:52:05+0530",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 21.0.5 (Oracle Corporation)"
)
@Component
public class ResumeMapperImpl implements ResumeMapper {

    @Override
    public ResumeDTO toDto(Resume resume) {
        if ( resume == null ) {
            return null;
        }

        ResumeDTO resumeDTO = new ResumeDTO();

        resumeDTO.setUuid( resume.getUuid() );
        resumeDTO.setOriginalFilename( resume.getOriginalFilename() );
        resumeDTO.setUploadedAt( resume.getUploadedAt() );

        resumeDTO.setStatus( resume.getStatus().name() );

        return resumeDTO;
    }
}
