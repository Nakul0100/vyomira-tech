package com.vyomira.tech.controller;

import com.vyomira.tech.dto.request.CompanyContactRequest;
import com.vyomira.tech.dto.request.CompanyRequest;
import com.vyomira.tech.dto.request.CrmNoteRequest;
import com.vyomira.tech.dto.response.CompanyResponse;
import com.vyomira.tech.dto.response.PageResponse;
import com.vyomira.tech.entity.CrmNote;
import com.vyomira.tech.exception.ResourceNotFoundException;
import com.vyomira.tech.repository.CrmNoteRepository;
import com.vyomira.tech.repository.CompanyRepository;
import com.vyomira.tech.repository.CompanyContactRepository;
import com.vyomira.tech.repository.JobMandateRepository;
import com.vyomira.tech.service.CompanyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/companies")
@RequiredArgsConstructor
public class CompanyController {

    private final CompanyService companyService;
    private final CrmNoteRepository crmNoteRepository;
    private final CompanyRepository companyRepository;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SALES')")
    public ResponseEntity<CompanyResponse> createCompany(@Valid @RequestBody CompanyRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(companyService.createCompany(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CompanyResponse> getCompany(@PathVariable UUID id) {
        return ResponseEntity.ok(companyService.getCompany(id));
    }

    @GetMapping
    public ResponseEntity<PageResponse<CompanyResponse>> getCompanies(
            @RequestParam(required = false) Boolean isActive,
            @RequestParam(required = false) String industry,
            @RequestParam(required = false) UUID salesId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        Sort sort = Sort.by(Sort.Direction.fromString(sortDir), sortBy);
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(companyService.getCompanies(isActive, industry, salesId, search, pageable));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALES')")
    public ResponseEntity<CompanyResponse> updateCompany(@PathVariable UUID id,
                                                          @Valid @RequestBody CompanyRequest request) {
        return ResponseEntity.ok(companyService.updateCompany(id, request));
    }

    @PostMapping("/{companyId}/contacts")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALES')")
    public ResponseEntity<CompanyResponse.ContactResponse> addContact(
            @PathVariable UUID companyId,
            @Valid @RequestBody CompanyContactRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(companyService.addContact(companyId, request));
    }

    @GetMapping("/{companyId}/contacts")
    public ResponseEntity<List<CompanyResponse.ContactResponse>> getContacts(@PathVariable UUID companyId) {
        return ResponseEntity.ok(companyService.getContacts(companyId));
    }

    @PostMapping("/{companyId}/notes")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALES', 'RECRUITER')")
    public ResponseEntity<CrmNote> addNote(@PathVariable UUID companyId,
                                           @Valid @RequestBody CrmNoteRequest request) {
        var company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company", "id", companyId));
        CrmNote note = CrmNote.builder()
                .company(company)
                .noteType(request.getNoteType() != null ? request.getNoteType() : "GENERAL")
                .content(request.getContent())
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(crmNoteRepository.save(note));
    }

    @GetMapping("/{companyId}/notes")
    public ResponseEntity<List<CrmNote>> getNotes(@PathVariable UUID companyId,
                                                   @RequestParam(defaultValue = "0") int page,
                                                   @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(crmNoteRepository.findByCompanyIdOrderByCreatedAtDesc(companyId, pageable).getContent());
    }
}
