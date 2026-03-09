package com.vyomira.tech.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Data
public class CandidateRequest {

    @NotBlank(message = "First name is required")
    @Size(max = 100)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 100)
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    private String phone;
    private String alternatePhone;
    private String currentCompany;
    private String currentRole;
    private BigDecimal experienceYears;
    private String currentLocation;
    private List<String> preferredLocations;
    private BigDecimal currentCtc;
    private BigDecimal expectedCtc;
    private Integer noticePeriodDays;
    private String source;
    private String linkedinUrl;
    private String githubUrl;
    private String portfolioUrl;
    private String summary;
    private String notes;
    private UUID assignedRecruiterId;
    private List<SkillEntry> skills;

    @Data
    public static class SkillEntry {
        private String name;
        private String category;
        private Integer proficiencyLevel;
        private BigDecimal yearsOfExperience;
    }
}
