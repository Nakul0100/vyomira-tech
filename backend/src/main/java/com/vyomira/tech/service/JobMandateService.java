package com.vyomira.tech.service;

import com.vyomira.tech.dto.request.JobMandateRequest;
import com.vyomira.tech.dto.response.JobMandateResponse;
import com.vyomira.tech.dto.response.PageResponse;
import com.vyomira.tech.entity.Company;
import com.vyomira.tech.entity.CompanyContact;
import com.vyomira.tech.entity.JobMandate;
import com.vyomira.tech.entity.User;
import com.vyomira.tech.enums.MandateStatus;
import com.vyomira.tech.exception.ResourceNotFoundException;
import com.vyomira.tech.repository.CompanyContactRepository;
import com.vyomira.tech.repository.CompanyRepository;
import com.vyomira.tech.repository.JobMandateRepository;
import com.vyomira.tech.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class JobMandateService {

    private final JobMandateRepository jobMandateRepository;
    private final CompanyRepository companyRepository;
    private final CompanyContactRepository companyContactRepository;
    private final UserRepository userRepository;

    @Transactional
    public JobMandateResponse createMandate(JobMandateRequest request) {
        Company company = companyRepository.findById(request.getCompanyId())
                .orElseThrow(() -> new ResourceNotFoundException("Company", "id", request.getCompanyId()));

        JobMandate mandate = JobMandate.builder()
                .company(company)
                .title(request.getTitle())
                .description(request.getDescription())
                .requirements(request.getRequirements())
                .requiredSkills(request.getRequiredSkills() != null
                        ? request.getRequiredSkills().toArray(new String[0]) : null)
                .experienceMin(request.getExperienceMin())
                .experienceMax(request.getExperienceMax())
                .salaryMin(request.getSalaryMin())
                .salaryMax(request.getSalaryMax())
                .location(request.getLocation())
                .remotePolicy(request.getRemotePolicy())
                .positionsCount(request.getPositionsCount() != null ? request.getPositionsCount() : 1)
                .positionsFilled(0)
                .status(MandateStatus.OPEN)
                .priority(request.getPriority() != null ? request.getPriority() : 3)
                .deadline(request.getDeadline())
                .build();

        if (request.getContactId() != null) {
            CompanyContact contact = companyContactRepository.findById(request.getContactId())
                    .orElseThrow(() -> new ResourceNotFoundException("Contact", "id", request.getContactId()));
            mandate.setContact(contact);
        }

        if (request.getAssignedRecruiterId() != null) {
            User recruiter = userRepository.findById(request.getAssignedRecruiterId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getAssignedRecruiterId()));
            mandate.setAssignedRecruiter(recruiter);
        }

        if (request.getAssignedSalesId() != null) {
            User sales = userRepository.findById(request.getAssignedSalesId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getAssignedSalesId()));
            mandate.setAssignedSales(sales);
        }

        mandate = jobMandateRepository.save(mandate);
        return mapToResponse(mandate);
    }

    @Transactional(readOnly = true)
    public JobMandateResponse getMandate(UUID id) {
        JobMandate mandate = jobMandateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("JobMandate", "id", id));
        return mapToResponse(mandate);
    }

    @Transactional(readOnly = true)
    public PageResponse<JobMandateResponse> getMandates(UUID companyId, MandateStatus status,
                                                         UUID recruiterId, String search, Pageable pageable) {
        Page<JobMandate> page = jobMandateRepository.findByFilters(companyId, status, recruiterId, search, pageable);
        Page<JobMandateResponse> responsePage = page.map(this::mapToResponse);
        return PageResponse.from(responsePage);
    }

    @Transactional
    public JobMandateResponse updateMandate(UUID id, JobMandateRequest request) {
        JobMandate mandate = jobMandateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("JobMandate", "id", id));

        mandate.setTitle(request.getTitle());
        mandate.setDescription(request.getDescription());
        mandate.setRequirements(request.getRequirements());
        mandate.setRequiredSkills(request.getRequiredSkills() != null
                ? request.getRequiredSkills().toArray(new String[0]) : null);
        mandate.setExperienceMin(request.getExperienceMin());
        mandate.setExperienceMax(request.getExperienceMax());
        mandate.setSalaryMin(request.getSalaryMin());
        mandate.setSalaryMax(request.getSalaryMax());
        mandate.setLocation(request.getLocation());
        mandate.setRemotePolicy(request.getRemotePolicy());
        mandate.setPositionsCount(request.getPositionsCount());
        mandate.setPriority(request.getPriority());
        mandate.setDeadline(request.getDeadline());

        mandate = jobMandateRepository.save(mandate);
        return mapToResponse(mandate);
    }

    @Transactional
    public JobMandateResponse updateMandateStatus(UUID id, MandateStatus status) {
        JobMandate mandate = jobMandateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("JobMandate", "id", id));
        mandate.setStatus(status);
        mandate = jobMandateRepository.save(mandate);
        return mapToResponse(mandate);
    }

    private JobMandateResponse mapToResponse(JobMandate mandate) {
        return JobMandateResponse.builder()
                .id(mandate.getId())
                .companyId(mandate.getCompany().getId())
                .companyName(mandate.getCompany().getName())
                .title(mandate.getTitle())
                .description(mandate.getDescription())
                .requirements(mandate.getRequirements())
                .requiredSkills(mandate.getRequiredSkills() != null ? List.of(mandate.getRequiredSkills()) : null)
                .experienceMin(mandate.getExperienceMin())
                .experienceMax(mandate.getExperienceMax())
                .salaryMin(mandate.getSalaryMin())
                .salaryMax(mandate.getSalaryMax())
                .location(mandate.getLocation())
                .remotePolicy(mandate.getRemotePolicy())
                .positionsCount(mandate.getPositionsCount())
                .positionsFilled(mandate.getPositionsFilled())
                .status(mandate.getStatus())
                .priority(mandate.getPriority())
                .deadline(mandate.getDeadline())
                .assignedRecruiterId(mandate.getAssignedRecruiter() != null
                        ? mandate.getAssignedRecruiter().getId() : null)
                .assignedRecruiterName(mandate.getAssignedRecruiter() != null
                        ? mandate.getAssignedRecruiter().getFullName() : null)
                .assignedSalesId(mandate.getAssignedSales() != null
                        ? mandate.getAssignedSales().getId() : null)
                .assignedSalesName(mandate.getAssignedSales() != null
                        ? mandate.getAssignedSales().getFullName() : null)
                .createdAt(mandate.getCreatedAt())
                .updatedAt(mandate.getUpdatedAt())
                .build();
    }
}
