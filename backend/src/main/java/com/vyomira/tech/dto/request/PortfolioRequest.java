package com.vyomira.tech.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class PortfolioRequest {

    @NotBlank(message = "Slug is required")
    private String slug;

    private String headline;
    private String bio;
    private String profilePhotoUrl;
    private String resumeUrl;
    private String githubUrl;
    private String linkedinUrl;
    private String websiteUrl;
    private List<String> skills;
    private String theme;
    private String customCss;
    private List<ProjectEntry> projects;
    private List<CertificationEntry> certifications;

    @Data
    public static class ProjectEntry {
        private String title;
        private String description;
        private List<String> techStack;
        private String projectUrl;
        private String githubUrl;
        private String imageUrl;
        private Integer displayOrder;
    }

    @Data
    public static class CertificationEntry {
        private String name;
        private String issuingOrganization;
        private String issueDate;
        private String expiryDate;
        private String credentialUrl;
        private Integer displayOrder;
    }
}
