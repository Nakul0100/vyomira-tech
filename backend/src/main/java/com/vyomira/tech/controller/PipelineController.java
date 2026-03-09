package com.vyomira.tech.controller;

import com.vyomira.tech.dto.request.PipelineUpdateRequest;
import com.vyomira.tech.dto.response.PipelineEntryResponse;
import com.vyomira.tech.enums.PipelineStageType;
import com.vyomira.tech.service.PipelineService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/pipeline")
@RequiredArgsConstructor
public class PipelineController {

    private final PipelineService pipelineService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECRUITER')")
    public ResponseEntity<PipelineEntryResponse> addToPipeline(@Valid @RequestBody PipelineUpdateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pipelineService.addToPipeline(request));
    }

    @PatchMapping("/{entryId}/stage")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECRUITER')")
    public ResponseEntity<PipelineEntryResponse> updateStage(
            @PathVariable UUID entryId,
            @RequestParam PipelineStageType stage,
            @RequestParam(required = false) String notes) {
        return ResponseEntity.ok(pipelineService.updateStage(entryId, stage, notes));
    }

    @GetMapping("/mandate/{mandateId}")
    public ResponseEntity<List<PipelineEntryResponse>> getPipelineByMandate(@PathVariable UUID mandateId) {
        return ResponseEntity.ok(pipelineService.getPipelineByMandate(mandateId));
    }

    @GetMapping("/mandate/{mandateId}/kanban")
    public ResponseEntity<Map<PipelineStageType, List<PipelineEntryResponse>>> getKanban(@PathVariable UUID mandateId) {
        return ResponseEntity.ok(pipelineService.getPipelineKanban(mandateId));
    }

    @GetMapping("/candidate/{candidateId}")
    public ResponseEntity<List<PipelineEntryResponse>> getCandidatePipelines(@PathVariable UUID candidateId) {
        return ResponseEntity.ok(pipelineService.getCandidatePipelines(candidateId));
    }
}
