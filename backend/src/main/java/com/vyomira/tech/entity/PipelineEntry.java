package com.vyomira.tech.entity;

import com.vyomira.tech.enums.PipelineStageType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "pipeline_entries", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"candidate_id", "mandate_id"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PipelineEntry extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id", nullable = false)
    private Candidate candidate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mandate_id", nullable = false)
    private JobMandate mandate;

    @Enumerated(EnumType.STRING)
    @Column(name = "stage", nullable = false)
    private PipelineStageType stage;

    @Column(name = "stage_order", nullable = false)
    @Builder.Default
    private Integer stageOrder = 0;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Column(name = "ai_match_score")
    private BigDecimal aiMatchScore;

    @Column(name = "moved_at", nullable = false)
    private Instant movedAt;

    @Column(name = "moved_by")
    private UUID movedBy;
}
