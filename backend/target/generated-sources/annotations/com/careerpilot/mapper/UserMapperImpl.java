package com.careerpilot.mapper;

import com.careerpilot.dto.response.UserDTO;
import com.careerpilot.entity.User;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-06-24T00:52:05+0530",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 21.0.5 (Oracle Corporation)"
)
@Component
public class UserMapperImpl implements UserMapper {

    @Override
    public UserDTO toDto(User user) {
        if ( user == null ) {
            return null;
        }

        UserDTO userDTO = new UserDTO();

        userDTO.setUuid( user.getUuid() );
        userDTO.setEmail( user.getEmail() );
        userDTO.setFullName( user.getFullName() );

        userDTO.setRole( user.getRole().name() );

        return userDTO;
    }
}
