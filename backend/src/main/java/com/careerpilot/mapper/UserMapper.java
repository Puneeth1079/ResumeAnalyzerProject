package com.careerpilot.mapper;

import com.careerpilot.dto.response.UserDTO;
import com.careerpilot.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @Mapping(target = "role", expression = "java(user.getRole().name())")
    UserDTO toDto(User user);
}
