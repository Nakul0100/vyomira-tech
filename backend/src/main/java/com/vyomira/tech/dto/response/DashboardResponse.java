package com.vyomira.tech.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class DashboardResponse {
    private long totalCandidates;
    private long activeCandidates;
    private long placedCandidates;
    private long openMandates;
    private long inProgressMandates;
    private long totalCompanies;
    private long activeCompanies;
    private long totalSubmissions;
    private long pendingSubmissions;
    private Map<String, Long> pipelineStageCount;
    private List<RecentSubmission> recentSubmissions;
    private Map<String, Long> recruiterProductivity;

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class RecentSubmission {
        private String candidateName;
        private String companyName;
        private String mandateTitle;
        private String status;
        private String submittedAt;
    }
}
