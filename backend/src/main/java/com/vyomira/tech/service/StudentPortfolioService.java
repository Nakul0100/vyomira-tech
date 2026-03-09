package com.vyomira.tech.service;

import com.vyomira.tech.dto.request.PortfolioRequest;
import com.vyomira.tech.dto.request.StudentRequest;
import com.vyomira.tech.entity.*;
import com.vyomira.tech.exception.DuplicateResourceException;
import com.vyomira.tech.exception.ResourceNotFoundException;
import com.vyomira.tech.repository.StudentPortfolioRepository;
import com.vyomira.tech.repository.StudentRepository;
import com.vyomira.tech.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class StudentPortfolioService {

    private final StudentRepository studentRepository;
    private final StudentPortfolioRepository portfolioRepository;
    private final UserRepository userRepository;

    @Transactional
    public Student createStudent(StudentRequest request) {
        if (studentRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Student with email " + request.getEmail() + " already exists");
        }

        Student student = Student.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .enrollmentDate(request.getEnrollmentDate())
                .graduationDate(request.getGraduationDate())
                .course(request.getCourse())
                .batch(request.getBatch())
                .status("ACTIVE")
                .build();

        if (request.getCoachId() != null) {
            User coach = userRepository.findById(request.getCoachId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getCoachId()));
            student.setCoach(coach);
        }

        return studentRepository.save(student);
    }

    @Transactional(readOnly = true)
    public Student getStudent(UUID id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
    }

    @Transactional(readOnly = true)
    public Page<Student> getStudents(UUID coachId, String batch, String status, String search, Pageable pageable) {
        return studentRepository.findByFilters(coachId, batch, status, search, pageable);
    }

    @Transactional
    public StudentPortfolio createOrUpdatePortfolio(UUID studentId, PortfolioRequest request) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        if (portfolioRepository.existsBySlug(request.getSlug())) {
            StudentPortfolio existing = portfolioRepository.findBySlug(request.getSlug()).orElse(null);
            if (existing != null && !existing.getStudent().getId().equals(studentId)) {
                throw new DuplicateResourceException("Portfolio slug '" + request.getSlug() + "' is already taken");
            }
        }

        StudentPortfolio portfolio = portfolioRepository.findByStudentId(studentId)
                .orElse(new StudentPortfolio());

        portfolio.setStudent(student);
        portfolio.setSlug(request.getSlug());
        portfolio.setHeadline(request.getHeadline());
        portfolio.setBio(request.getBio());
        portfolio.setProfilePhotoUrl(request.getProfilePhotoUrl());
        portfolio.setResumeUrl(request.getResumeUrl());
        portfolio.setGithubUrl(request.getGithubUrl());
        portfolio.setLinkedinUrl(request.getLinkedinUrl());
        portfolio.setWebsiteUrl(request.getWebsiteUrl());
        portfolio.setSkills(request.getSkills() != null ? request.getSkills().toArray(new String[0]) : null);
        portfolio.setTheme(request.getTheme());
        portfolio.setCustomCss(request.getCustomCss());

        portfolio = portfolioRepository.save(portfolio);

        if (request.getProjects() != null) {
            portfolio.getProjects().clear();
            List<PortfolioProject> projects = new ArrayList<>();
            for (PortfolioRequest.ProjectEntry pe : request.getProjects()) {
                PortfolioProject project = PortfolioProject.builder()
                        .portfolio(portfolio)
                        .title(pe.getTitle())
                        .description(pe.getDescription())
                        .techStack(pe.getTechStack() != null ? pe.getTechStack().toArray(new String[0]) : null)
                        .projectUrl(pe.getProjectUrl())
                        .githubUrl(pe.getGithubUrl())
                        .imageUrl(pe.getImageUrl())
                        .displayOrder(pe.getDisplayOrder() != null ? pe.getDisplayOrder() : 0)
                        .build();
                projects.add(project);
            }
            portfolio.getProjects().addAll(projects);
        }

        if (request.getCertifications() != null) {
            portfolio.getCertifications().clear();
            List<PortfolioCertification> certs = new ArrayList<>();
            for (PortfolioRequest.CertificationEntry ce : request.getCertifications()) {
                PortfolioCertification cert = PortfolioCertification.builder()
                        .portfolio(portfolio)
                        .name(ce.getName())
                        .issuingOrganization(ce.getIssuingOrganization())
                        .issueDate(ce.getIssueDate() != null ? LocalDate.parse(ce.getIssueDate()) : null)
                        .expiryDate(ce.getExpiryDate() != null ? LocalDate.parse(ce.getExpiryDate()) : null)
                        .credentialUrl(ce.getCredentialUrl())
                        .displayOrder(ce.getDisplayOrder() != null ? ce.getDisplayOrder() : 0)
                        .build();
                certs.add(cert);
            }
            portfolio.getCertifications().addAll(certs);
        }

        return portfolioRepository.save(portfolio);
    }

    @Transactional(readOnly = true)
    public StudentPortfolio getPublicPortfolio(String slug) {
        return portfolioRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "slug", slug));
    }

    @Transactional
    public StudentPortfolio publishPortfolio(UUID studentId) {
        StudentPortfolio portfolio = portfolioRepository.findByStudentId(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "studentId", studentId));
        portfolio.setIsPublished(true);
        return portfolioRepository.save(portfolio);
    }
}
