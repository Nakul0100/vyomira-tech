package com.vyomira.tech.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class SubmissionRequest {

    @NotNull(message = "Pipeline entry ID is required")
    private UUID pipelineEntryId;

    private UUID resumeId;
    private String internalNotes;
    private Boolean useMaskedResume;
}
