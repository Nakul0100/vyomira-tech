package com.vyomira.tech.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
public class JobMandateRequest {

    @NotNull(message = "Company ID is required")
    private UUID companyId;

    private UUID contactId;

    @NotBlank(message = "Job title is required")
    @Size(max = 255)
    private String title;

    private String description;
    private String requirements;
    private List<String> requiredSkills;
    private BigDecimal experienceMin;
    private BigDecimal experienceMax;
    private BigDecimal salaryMin;
    private BigDecimal salaryMax;
    private String location;
    private String remotePolicy;
    private Integer positionsCount;
    private Integer priority;
    private LocalDate deadline;
    private UUID assignedRecruiterId;
    private UUID assignedSalesId;
}
