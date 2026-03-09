package com.vyomira.tech.service;

import com.vyomira.tech.dto.request.CandidateRequest;
import com.vyomira.tech.dto.response.CandidateResponse;
import com.vyomira.tech.dto.response.PageResponse;
import com.vyomira.tech.entity.Candidate;
import com.vyomira.tech.entity.CandidateSkill;
import com.vyomira.tech.entity.Skill;
import com.vyomira.tech.entity.User;
import com.vyomira.tech.enums.CandidateStatus;
import com.vyomira.tech.exception.DuplicateResourceException;
import com.vyomira.tech.exception.ResourceNotFoundException;
import com.vyomira.tech.repository.CandidateRepository;
import com.vyomira.tech.repository.CandidateSkillRepository;
import com.vyomira.tech.repository.SkillRepository;
import com.vyomira.tech.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CandidateService {

    private final CandidateRepository candidateRepository;
    private final CandidateSkillRepository candidateSkillRepository;
    private final SkillRepository skillRepository;
    private final UserRepository userRepository;

    @Transactional
    public CandidateResponse createCandidate(CandidateRequest request) {
        List<Candidate> duplicates = candidateRepository.findDuplicates(
                request.getEmail(),
                request.getPhone(),
                request.getFirstName(),
                request.getLastName()
        );

        if (!duplicates.isEmpty()) {
            throw new DuplicateResourceException(
                    "Duplicate candidate detected. Existing candidate ID: " + duplicates.get(0).getId());
        }

        Candidate candidate = Candidate.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .alternatePhone(request.getAlternatePhone())
                .currentCompany(request.getCurrentCompany())
                .currentRole(request.getCurrentRole())
                .experienceYears(request.getExperienceYears())
                .currentLocation(request.getCurrentLocation())
                .preferredLocations(request.getPreferredLocations() != null
                        ? request.getPreferredLocations().toArray(new String[0]) : null)
                .currentCtc(request.getCurrentCtc())
                .expectedCtc(request.getExpectedCtc())
                .noticePeriodDays(request.getNoticePeriodDays())
                .status(CandidateStatus.NEW)
                .source(request.getSource())
                .linkedinUrl(request.getLinkedinUrl())
                .githubUrl(request.getGithubUrl())
                .portfolioUrl(request.getPortfolioUrl())
                .summary(request.getSummary())
                .notes(request.getNotes())
                .build();

        if (request.getAssignedRecruiterId() != null) {
            User recruiter = userRepository.findById(request.getAssignedRecruiterId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getAssignedRecruiterId()));
            candidate.setAssignedRecruiter(recruiter);
        }

        candidate = candidateRepository.save(candidate);

        if (request.getSkills() != null && !request.getSkills().isEmpty()) {
            addSkillsToCandidate(candidate, request.getSkills());
        }

        return mapToResponse(candidate);
    }

    @Transactional(readOnly = true)
    public CandidateResponse getCandidate(UUID id) {
        Candidate candidate = candidateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", "id", id));
        return mapToResponse(candidate);
    }

    @Transactional(readOnly = true)
    public PageResponse<CandidateResponse> getCandidates(CandidateStatus status, UUID recruiterId,
                                                          BigDecimal minExp, BigDecimal maxExp,
                                                          String search, Pageable pageable) {
        Page<Candidate> page = candidateRepository.findByFilters(status, recruiterId, minExp, maxExp, search, pageable);
        Page<CandidateResponse> responsePage = page.map(this::mapToResponse);
        return PageResponse.from(responsePage);
    }

    @Transactional
    public CandidateResponse updateCandidate(UUID id, CandidateRequest request) {
        Candidate candidate = candidateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", "id", id));

        candidate.setFirstName(request.getFirstName());
        candidate.setLastName(request.getLastName());
        candidate.setEmail(request.getEmail());
        candidate.setPhone(request.getPhone());
        candidate.setAlternatePhone(request.getAlternatePhone());
        candidate.setCurrentCompany(request.getCurrentCompany());
        candidate.setCurrentRole(request.getCurrentRole());
        candidate.setExperienceYears(request.getExperienceYears());
        candidate.setCurrentLocation(request.getCurrentLocation());
        candidate.setPreferredLocations(request.getPreferredLocations() != null
                ? request.getPreferredLocations().toArray(new String[0]) : null);
        candidate.setCurrentCtc(request.getCurrentCtc());
        candidate.setExpectedCtc(request.getExpectedCtc());
        candidate.setNoticePeriodDays(request.getNoticePeriodDays());
        candidate.setSource(request.getSource());
        candidate.setLinkedinUrl(request.getLinkedinUrl());
        candidate.setGithubUrl(request.getGithubUrl());
        candidate.setPortfolioUrl(request.getPortfolioUrl());
        candidate.setSummary(request.getSummary());
        candidate.setNotes(request.getNotes());

        if (request.getAssignedRecruiterId() != null) {
            User recruiter = userRepository.findById(request.getAssignedRecruiterId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getAssignedRecruiterId()));
            candidate.setAssignedRecruiter(recruiter);
        }

        candidate = candidateRepository.save(candidate);

        if (request.getSkills() != null) {
            candidateSkillRepository.deleteByCandidateId(candidate.getId());
            addSkillsToCandidate(candidate, request.getSkills());
        }

        return mapToResponse(candidate);
    }

    @Transactional
    public void deleteCandidate(UUID id) {
        if (!candidateRepository.existsById(id)) {
            throw new ResourceNotFoundException("Candidate", "id", id);
        }
        candidateRepository.deleteById(id);
    }

    @Transactional
    public CandidateResponse updateCandidateStatus(UUID id, CandidateStatus status) {
        Candidate candidate = candidateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", "id", id));
        candidate.setStatus(status);
        candidate = candidateRepository.save(candidate);
        return mapToResponse(candidate);
    }

    private void addSkillsToCandidate(Candidate candidate, List<CandidateRequest.SkillEntry> skillEntries) {
        List<CandidateSkill> candidateSkills = new ArrayList<>();
        for (CandidateRequest.SkillEntry entry : skillEntries) {
            Skill skill = skillRepository.findByNameIgnoreCase(entry.getName())
                    .orElseGet(() -> {
                        Skill newSkill = Skill.builder()
                                .name(entry.getName())
                                .category(entry.getCategory())
                                .build();
                        return skillRepository.save(newSkill);
                    });

            CandidateSkill candidateSkill = CandidateSkill.builder()
                    .candidate(candidate)
                    .skill(skill)
                    .proficiencyLevel(entry.getProficiencyLevel())
                    .yearsOfExperience(entry.getYearsOfExperience())
                    .build();
            candidateSkills.add(candidateSkill);
        }
        candidateSkillRepository.saveAll(candidateSkills);
    }

    private CandidateResponse mapToResponse(Candidate candidate) {
        List<CandidateResponse.SkillResponse> skills = candidate.getCandidateSkills().stream()
                .map(cs -> CandidateResponse.SkillResponse.builder()
                        .id(cs.getSkill().getId())
                        .name(cs.getSkill().getName())
                        .category(cs.getSkill().getCategory())
                        .proficiencyLevel(cs.getProficiencyLevel())
                        .yearsOfExperience(cs.getYearsOfExperience())
                        .build())
                .toList();

        return CandidateResponse.builder()
                .id(candidate.getId())
                .firstName(candidate.getFirstName())
                .lastName(candidate.getLastName())
                .email(candidate.getEmail())
                .phone(candidate.getPhone())
                .currentCompany(candidate.getCurrentCompany())
                .currentRole(candidate.getCurrentRole())
                .experienceYears(candidate.getExperienceYears())
                .currentLocation(candidate.getCurrentLocation())
                .preferredLocations(candidate.getPreferredLocations() != null
                        ? List.of(candidate.getPreferredLocations()) : null)
                .currentCtc(candidate.getCurrentCtc())
                .expectedCtc(candidate.getExpectedCtc())
                .noticePeriodDays(candidate.getNoticePeriodDays())
                .status(candidate.getStatus())
                .source(candidate.getSource())
                .linkedinUrl(candidate.getLinkedinUrl())
                .githubUrl(candidate.getGithubUrl())
                .portfolioUrl(candidate.getPortfolioUrl())
                .summary(candidate.getSummary())
                .aiRiskScore(candidate.getAiRiskScore())
                .assignedRecruiterId(candidate.getAssignedRecruiter() != null
                        ? candidate.getAssignedRecruiter().getId() : null)
                .assignedRecruiterName(candidate.getAssignedRecruiter() != null
                        ? candidate.getAssignedRecruiter().getFullName() : null)
                .skills(skills)
                .createdAt(candidate.getCreatedAt())
                .updatedAt(candidate.getUpdatedAt())
                .build();
    }
}
