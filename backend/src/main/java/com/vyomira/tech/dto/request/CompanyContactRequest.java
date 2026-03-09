package com.vyomira.tech.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CompanyContactRequest {

    @NotBlank(message = "First name is required")
    @Size(max = 100)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 100)
    private String lastName;

    private String email;
    private String phone;
    private String designation;
    private String department;
    private Boolean isPrimary;
    private String linkedinUrl;
    private String notes;
}
