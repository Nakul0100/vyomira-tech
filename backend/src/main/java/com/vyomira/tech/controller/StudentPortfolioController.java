package com.vyomira.tech.controller;

import com.vyomira.tech.dto.request.PortfolioRequest;
import com.vyomira.tech.dto.request.StudentRequest;
import com.vyomira.tech.entity.Student;
import com.vyomira.tech.entity.StudentPortfolio;
import com.vyomira.tech.service.StudentPortfolioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class StudentPortfolioController {

    private final StudentPortfolioService studentPortfolioService;

    // Student endpoints
    @PostMapping("/students")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public ResponseEntity<Student> createStudent(@Valid @RequestBody StudentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(studentPortfolioService.createStudent(request));
    }

    @GetMapping("/students/{id}")
    public ResponseEntity<Student> getStudent(@PathVariable UUID id) {
        return ResponseEntity.ok(studentPortfolioService.getStudent(id));
    }

    @GetMapping("/students")
    public ResponseEntity<Page<Student>> getStudents(
            @RequestParam(required = false) UUID coachId,
            @RequestParam(required = false) String batch,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(studentPortfolioService.getStudents(coachId, batch, status, search, pageable));
    }

    // Portfolio endpoints
    @PostMapping("/students/{studentId}/portfolio")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public ResponseEntity<StudentPortfolio> createOrUpdatePortfolio(
            @PathVariable UUID studentId,
            @Valid @RequestBody PortfolioRequest request) {
        return ResponseEntity.ok(studentPortfolioService.createOrUpdatePortfolio(studentId, request));
    }

    @PostMapping("/students/{studentId}/portfolio/publish")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public ResponseEntity<StudentPortfolio> publishPortfolio(@PathVariable UUID studentId) {
        return ResponseEntity.ok(studentPortfolioService.publishPortfolio(studentId));
    }

    // Public portfolio endpoint
    @GetMapping("/portfolio/public/{slug}")
    public ResponseEntity<StudentPortfolio> getPublicPortfolio(@PathVariable String slug) {
        return ResponseEntity.ok(studentPortfolioService.getPublicPortfolio(slug));
    }
}
