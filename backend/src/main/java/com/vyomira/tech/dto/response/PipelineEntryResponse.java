package com.vyomira.tech.dto.response;

import com.vyomira.tech.enums.PipelineStageType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PipelineEntryResponse {
    private UUID id;
    private UUID candidateId;
    private String candidateName;
    private String candidateEmail;
    private String candidateCurrentRole;
    private UUID mandateId;
    private String mandateTitle;
    private PipelineStageType stage;
    private Integer stageOrder;
    private String notes;
    private BigDecimal aiMatchScore;
    private Instant movedAt;
    private Instant createdAt;
}
