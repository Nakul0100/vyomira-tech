package com.vyomira.tech.dto.response;

import com.vyomira.tech.enums.UserRole;
import com.vyomira.tech.enums.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserResponse {
    private UUID id;
    private String email;
    private String firstName;
    private String lastName;
    private UserRole role;
    private UserStatus status;
    private String phone;
    private String avatarUrl;
    private Instant lastLoginAt;
    private Instant createdAt;
}
