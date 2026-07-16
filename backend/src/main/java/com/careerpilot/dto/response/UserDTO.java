package com.careerpilot.dto.response;

import lombok.Data;

@Data
public class UserDTO {
    private String uuid;
    private String email;
    private String fullName;
    private String role;
}
