package com.vyomira.tech.dto.response;

import com.vyomira.tech.enums.MandateStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class JobMandateResponse {
    private UUID id;
    private UUID companyId;
    private String companyName;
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
    private Integer positionsFilled;
    private MandateStatus status;
    private Integer priority;
    private LocalDate deadline;
    private UUID assignedRecruiterId;
    private String assignedRecruiterName;
    private UUID assignedSalesId;
    private String assignedSalesName;
    private Instant createdAt;
    private Instant updatedAt;
}
