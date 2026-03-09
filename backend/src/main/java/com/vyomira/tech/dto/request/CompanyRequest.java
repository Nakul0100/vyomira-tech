package com.vyomira.tech.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.UUID;

@Data
public class CompanyRequest {

    @NotBlank(message = "Company name is required")
    @Size(max = 255)
    private String name;

    private String industry;
    private String website;
    private String companySize;
    private String headquartersLocation;
    private String description;
    private String logoUrl;
    private UUID assignedSalesId;
}
