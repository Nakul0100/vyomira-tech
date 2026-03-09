package com.vyomira.tech.service;

import com.vyomira.tech.dto.response.DashboardResponse;
import com.vyomira.tech.enums.CandidateStatus;
import com.vyomira.tech.enums.MandateStatus;
import com.vyomira.tech.enums.PipelineStageType;
import com.vyomira.tech.enums.SubmissionStatus;
import com.vyomira.tech.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final CandidateRepository candidateRepository;
    private final JobMandateRepository jobMandateRepository;
    private final CompanyRepository companyRepository;
    private final SubmissionRepository submissionRepository;
    private final PipelineEntryRepository pipelineEntryRepository;

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {
        Map<String, Long> pipelineStageCount = new LinkedHashMap<>();
        Arrays.stream(PipelineStageType.values()).forEach(stage ->
                pipelineStageCount.put(stage.name(), pipelineEntryRepository.countByStage(stage))
        );

        List<DashboardResponse.RecentSubmission> recentSubmissions = submissionRepository
                .findAll(PageRequest.of(0, 10, Sort.by(Sort.Direction.DESC, "createdAt")))
                .getContent()
                .stream()
                .map(s -> DashboardResponse.RecentSubmission.builder()
                        .candidateName(s.getCandidate().getFullName())
                        .companyName(s.getCompany().getName())
                        .mandateTitle(s.getMandate().getTitle())
                        .status(s.getStatus().name())
                        .submittedAt(s.getSubmittedAt() != null ? s.getSubmittedAt().toString() : null)
                        .build())
                .toList();

        return DashboardResponse.builder()
                .totalCandidates(candidateRepository.count())
                .activeCandidates(candidateRepository.countByStatus(CandidateStatus.ACTIVE))
                .placedCandidates(candidateRepository.countByStatus(CandidateStatus.PLACED))
                .openMandates(jobMandateRepository.countByStatus(MandateStatus.OPEN))
                .inProgressMandates(jobMandateRepository.countByStatus(MandateStatus.IN_PROGRESS))
                .totalCompanies(companyRepository.count())
                .activeCompanies(companyRepository.countByIsActive(true))
                .totalSubmissions(submissionRepository.count())
                .pendingSubmissions(submissionRepository.countByStatus(SubmissionStatus.PENDING))
                .pipelineStageCount(pipelineStageCount)
                .recentSubmissions(recentSubmissions)
                .build();
    }
}
