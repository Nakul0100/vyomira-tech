package com.vyomira.tech.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class CrmNoteRequest {

    @NotNull(message = "Company ID is required")
    private UUID companyId;

    private UUID contactId;
    private UUID mandateId;
    private String noteType;

    @NotBlank(message = "Content is required")
    private String content;
}
