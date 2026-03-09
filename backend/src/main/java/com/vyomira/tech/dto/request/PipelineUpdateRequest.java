package com.vyomira.tech.dto.request;

import com.vyomira.tech.enums.PipelineStageType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class PipelineUpdateRequest {

    @NotNull(message = "Candidate ID is required")
    private UUID candidateId;

    @NotNull(message = "Mandate ID is required")
    private UUID mandateId;

    @NotNull(message = "Stage is required")
    private PipelineStageType stage;

    private String notes;
}
