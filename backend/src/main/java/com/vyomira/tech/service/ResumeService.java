package com.vyomira.tech.service;

import com.vyomira.tech.entity.Candidate;
import com.vyomira.tech.entity.Resume;
import com.vyomira.tech.enums.CandidateStatus;
import com.vyomira.tech.enums.ResumeFormat;
import com.vyomira.tech.exception.BadRequestException;
import com.vyomira.tech.exception.ResourceNotFoundException;
import com.vyomira.tech.repository.CandidateRepository;
import com.vyomira.tech.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ResumeService {

    private static final Logger logger = LoggerFactory.getLogger(ResumeService.class);

    private final ResumeRepository resumeRepository;
    private final CandidateRepository candidateRepository;

    @Value("${aws.s3.bucket:vyomira-files}")
    private String s3Bucket;

    @Transactional
    public List<Resume> uploadResumes(UUID candidateId, List<MultipartFile> files) {
        Candidate candidate = candidateRepository.findById(candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", "id", candidateId));

        List<Resume> resumes = new ArrayList<>();
        boolean hasPrimary = resumeRepository.findByCandidateIdAndIsPrimaryTrue(candidateId).isPresent();

        for (MultipartFile file : files) {
            validateFile(file);
            String originalFilename = file.getOriginalFilename();
            ResumeFormat format = getResumeFormat(originalFilename);
            String s3Key = generateS3Key(candidateId, originalFilename);

            // In production, upload to S3 here
            // s3Client.putObject(...)

            Resume resume = Resume.builder()
                    .candidate(candidate)
                    .originalFilename(originalFilename)
                    .fileFormat(format)
                    .s3RawKey(s3Key)
                    .isPrimary(!hasPrimary && resumes.isEmpty())
                    .build();

            resumes.add(resumeRepository.save(resume));
        }

        return resumes;
    }

    @Transactional
    public List<Resume> bulkUploadResumes(List<MultipartFile> files) {
        List<Resume> allResumes = new ArrayList<>();

        for (MultipartFile file : files) {
            validateFile(file);
            String originalFilename = file.getOriginalFilename();
            ResumeFormat format = getResumeFormat(originalFilename);
            String s3Key = "resumes/unassigned/" + UUID.randomUUID() + "/" + originalFilename;

            // Create placeholder candidate from filename
            Candidate candidate = Candidate.builder()
                    .firstName(extractNameFromFilename(originalFilename))
                    .lastName("(Pending)")
                    .email(UUID.randomUUID() + "@pending.vyomira.tech")
                    .status(CandidateStatus.NEW)
                    .source("Bulk Upload")
                    .build();
            candidate = candidateRepository.save(candidate);

            Resume resume = Resume.builder()
                    .candidate(candidate)
                    .originalFilename(originalFilename)
                    .fileFormat(format)
                    .s3RawKey(s3Key)
                    .isPrimary(true)
                    .build();

            allResumes.add(resumeRepository.save(resume));

            // Trigger async AI parsing
            triggerAIParsing(resume);
        }

        return allResumes;
    }

    @Async
    public void triggerAIParsing(Resume resume) {
        logger.info("Triggering AI parsing for resume: {}", resume.getId());
        // This would call the AI microservice to parse the resume
        // RestTemplate or WebClient call to ai-service/parse
    }

    @Transactional(readOnly = true)
    public List<Resume> getCandidateResumes(UUID candidateId) {
        return resumeRepository.findByCandidateId(candidateId);
    }

    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new BadRequestException("File is empty");
        }

        String filename = file.getOriginalFilename();
        if (filename == null) {
            throw new BadRequestException("File name is required");
        }

        String extension = filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
        if (!extension.equals("pdf") && !extension.equals("docx")) {
            throw new BadRequestException("Only PDF and DOCX files are supported");
        }

        if (file.getSize() > 50 * 1024 * 1024) {
            throw new BadRequestException("File size must be less than 50MB");
        }
    }

    private ResumeFormat getResumeFormat(String filename) {
        if (filename == null) {
            throw new BadRequestException("Filename is required");
        }
        String extension = filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
        return switch (extension) {
            case "pdf" -> ResumeFormat.PDF;
            case "docx" -> ResumeFormat.DOCX;
            default -> throw new BadRequestException("Unsupported file format: " + extension);
        };
    }

    private String generateS3Key(UUID candidateId, String filename) {
        return String.format("resumes/%s/%s/%s", candidateId, UUID.randomUUID(), filename);
    }

    private String extractNameFromFilename(String filename) {
        if (filename == null) return "Unknown";
        String name = filename.replaceAll("\\.(pdf|docx)$", "")
                .replaceAll("[_\\-]", " ")
                .replaceAll("(?i)(resume|cv|curriculum vitae)", "")
                .trim();
        return name.isEmpty() ? "Unknown" : name;
    }
}
