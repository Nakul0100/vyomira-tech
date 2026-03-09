package com.vyomira.tech.entity;

import com.vyomira.tech.enums.MandateStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "job_mandates")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobMandate extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contact_id")
    private CompanyContact contact;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "requirements", columnDefinition = "TEXT")
    private String requirements;

    @Column(name = "required_skills", columnDefinition = "text[]")
    private String[] requiredSkills;

    @Column(name = "experience_min")
    private BigDecimal experienceMin;

    @Column(name = "experience_max")
    private BigDecimal experienceMax;

    @Column(name = "salary_min")
    private BigDecimal salaryMin;

    @Column(name = "salary_max")
    private BigDecimal salaryMax;

    @Column(name = "location")
    private String location;

    @Column(name = "remote_policy")
    private String remotePolicy;

    @Column(name = "positions_count", nullable = false)
    @Builder.Default
    private Integer positionsCount = 1;

    @Column(name = "positions_filled", nullable = false)
    @Builder.Default
    private Integer positionsFilled = 0;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private MandateStatus status;

    @Column(name = "priority")
    @Builder.Default
    private Integer priority = 3;

    @Column(name = "deadline")
    private LocalDate deadline;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_recruiter_id")
    private User assignedRecruiter;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_sales_id")
    private User assignedSales;

    @OneToMany(mappedBy = "mandate", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<PipelineEntry> pipelineEntries = new ArrayList<>();
}
