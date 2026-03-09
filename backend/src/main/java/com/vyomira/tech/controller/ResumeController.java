package com.vyomira.tech.controller;

import com.vyomira.tech.entity.Resume;
import com.vyomira.tech.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/resumes")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping("/upload/{candidateId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECRUITER')")
    public ResponseEntity<List<Resume>> uploadResumes(
            @PathVariable UUID candidateId,
            @RequestParam("files") List<MultipartFile> files) {
        return ResponseEntity.status(HttpStatus.CREATED).body(resumeService.uploadResumes(candidateId, files));
    }

    @PostMapping("/bulk-upload")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECRUITER')")
    public ResponseEntity<List<Resume>> bulkUpload(@RequestParam("files") List<MultipartFile> files) {
        return ResponseEntity.status(HttpStatus.CREATED).body(resumeService.bulkUploadResumes(files));
    }

    @GetMapping("/candidate/{candidateId}")
    public ResponseEntity<List<Resume>> getCandidateResumes(@PathVariable UUID candidateId) {
        return ResponseEntity.ok(resumeService.getCandidateResumes(candidateId));
    }
}
