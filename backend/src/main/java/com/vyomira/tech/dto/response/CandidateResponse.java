package com.vyomira.tech.dto.response;

import com.vyomira.tech.enums.CandidateStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CandidateResponse {
    private UUID id;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String currentCompany;
    private String currentRole;
    private BigDecimal experienceYears;
    private String currentLocation;
    private List<String> preferredLocations;
    private BigDecimal currentCtc;
    private BigDecimal expectedCtc;
    private Integer noticePeriodDays;
    private CandidateStatus status;
    private String source;
    private String linkedinUrl;
    private String githubUrl;
    private String portfolioUrl;
    private String summary;
    private BigDecimal aiRiskScore;
    private UUID assignedRecruiterId;
    private String assignedRecruiterName;
    private List<SkillResponse> skills;
    private Instant createdAt;
    private Instant updatedAt;

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class SkillResponse {
        private UUID id;
        private String name;
        private String category;
        private Integer proficiencyLevel;
        private BigDecimal yearsOfExperience;
    }
}
