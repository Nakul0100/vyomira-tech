package com.vyomira.tech.service;

import com.vyomira.tech.dto.request.PipelineUpdateRequest;
import com.vyomira.tech.dto.response.PipelineEntryResponse;
import com.vyomira.tech.entity.Candidate;
import com.vyomira.tech.entity.JobMandate;
import com.vyomira.tech.entity.PipelineEntry;
import com.vyomira.tech.enums.PipelineStageType;
import com.vyomira.tech.exception.DuplicateResourceException;
import com.vyomira.tech.exception.ResourceNotFoundException;
import com.vyomira.tech.repository.CandidateRepository;
import com.vyomira.tech.repository.JobMandateRepository;
import com.vyomira.tech.repository.PipelineEntryRepository;
import com.vyomira.tech.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PipelineService {

    private final PipelineEntryRepository pipelineEntryRepository;
    private final CandidateRepository candidateRepository;
    private final JobMandateRepository jobMandateRepository;

    @Transactional
    public PipelineEntryResponse addToPipeline(PipelineUpdateRequest request) {
        Candidate candidate = candidateRepository.findById(request.getCandidateId())
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", "id", request.getCandidateId()));

        JobMandate mandate = jobMandateRepository.findById(request.getMandateId())
                .orElseThrow(() -> new ResourceNotFoundException("JobMandate", "id", request.getMandateId()));

        pipelineEntryRepository.findByCandidateIdAndMandateId(candidate.getId(), mandate.getId())
                .ifPresent(existing -> {
                    throw new DuplicateResourceException("Candidate is already in this pipeline");
                });

        UUID currentUserId = getCurrentUserId();

        PipelineEntry entry = PipelineEntry.builder()
                .candidate(candidate)
                .mandate(mandate)
                .stage(request.getStage() != null ? request.getStage() : PipelineStageType.SOURCED)
                .stageOrder(request.getStage() != null ? request.getStage().ordinal() : 0)
                .notes(request.getNotes())
                .movedAt(Instant.now())
                .movedBy(currentUserId)
                .build();

        entry = pipelineEntryRepository.save(entry);
        return mapToResponse(entry);
    }

    @Transactional
    public PipelineEntryResponse updateStage(UUID entryId, PipelineStageType stage, String notes) {
        PipelineEntry entry = pipelineEntryRepository.findById(entryId)
                .orElseThrow(() -> new ResourceNotFoundException("PipelineEntry", "id", entryId));

        entry.setStage(stage);
        entry.setStageOrder(stage.ordinal());
        entry.setMovedAt(Instant.now());
        entry.setMovedBy(getCurrentUserId());

        if (notes != null) {
            entry.setNotes(notes);
        }

        entry = pipelineEntryRepository.save(entry);
        return mapToResponse(entry);
    }

    @Transactional(readOnly = true)
    public List<PipelineEntryResponse> getPipelineByMandate(UUID mandateId) {
        List<PipelineEntry> entries = pipelineEntryRepository.findByMandateId(mandateId);
        return entries.stream().map(this::mapToResponse).toList();
    }

    @Transactional(readOnly = true)
    public Map<PipelineStageType, List<PipelineEntryResponse>> getPipelineKanban(UUID mandateId) {
        List<PipelineEntry> entries = pipelineEntryRepository.findByMandateId(mandateId);
        return entries.stream()
                .map(this::mapToResponse)
                .collect(Collectors.groupingBy(PipelineEntryResponse::getStage));
    }

    @Transactional(readOnly = true)
    public List<PipelineEntryResponse> getCandidatePipelines(UUID candidateId) {
        List<PipelineEntry> entries = pipelineEntryRepository.findByCandidateId(candidateId);
        return entries.stream().map(this::mapToResponse).toList();
    }

    private UUID getCurrentUserId() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return principal.getId();
    }

    private PipelineEntryResponse mapToResponse(PipelineEntry entry) {
        return PipelineEntryResponse.builder()
                .id(entry.getId())
                .candidateId(entry.getCandidate().getId())
                .candidateName(entry.getCandidate().getFullName())
                .candidateEmail(entry.getCandidate().getEmail())
                .candidateCurrentRole(entry.getCandidate().getCurrentRole())
                .mandateId(entry.getMandate().getId())
                .mandateTitle(entry.getMandate().getTitle())
                .stage(entry.getStage())
                .stageOrder(entry.getStageOrder())
                .notes(entry.getNotes())
                .aiMatchScore(entry.getAiMatchScore())
                .movedAt(entry.getMovedAt())
                .createdAt(entry.getCreatedAt())
                .build();
    }
}
