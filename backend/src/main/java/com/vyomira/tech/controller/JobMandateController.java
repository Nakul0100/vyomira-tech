package com.vyomira.tech.controller;

import com.vyomira.tech.dto.request.JobMandateRequest;
import com.vyomira.tech.dto.response.JobMandateResponse;
import com.vyomira.tech.dto.response.PageResponse;
import com.vyomira.tech.enums.MandateStatus;
import com.vyomira.tech.service.JobMandateService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/mandates")
@RequiredArgsConstructor
public class JobMandateController {

    private final JobMandateService jobMandateService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SALES', 'RECRUITER')")
    public ResponseEntity<JobMandateResponse> createMandate(@Valid @RequestBody JobMandateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jobMandateService.createMandate(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobMandateResponse> getMandate(@PathVariable UUID id) {
        return ResponseEntity.ok(jobMandateService.getMandate(id));
    }

    @GetMapping
    public ResponseEntity<PageResponse<JobMandateResponse>> getMandates(
            @RequestParam(required = false) UUID companyId,
            @RequestParam(required = false) MandateStatus status,
            @RequestParam(required = false) UUID recruiterId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        Sort sort = Sort.by(Sort.Direction.fromString(sortDir), sortBy);
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(jobMandateService.getMandates(companyId, status, recruiterId, search, pageable));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALES', 'RECRUITER')")
    public ResponseEntity<JobMandateResponse> updateMandate(@PathVariable UUID id,
                                                             @Valid @RequestBody JobMandateRequest request) {
        return ResponseEntity.ok(jobMandateService.updateMandate(id, request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALES', 'RECRUITER')")
    public ResponseEntity<JobMandateResponse> updateStatus(@PathVariable UUID id,
                                                            @RequestParam MandateStatus status) {
        return ResponseEntity.ok(jobMandateService.updateMandateStatus(id, status));
    }
}
