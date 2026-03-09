package com.vyomira.tech.repository;

import com.vyomira.tech.entity.Submission;
import com.vyomira.tech.enums.SubmissionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, UUID> {

    Page<Submission> findByMandateId(UUID mandateId, Pageable pageable);

    Page<Submission> findByCandidateId(UUID candidateId, Pageable pageable);

    Page<Submission> findByCompanyId(UUID companyId, Pageable pageable);

    List<Submission> findByStatus(SubmissionStatus status);

    @Query("SELECT s FROM Submission s WHERE " +
           "(:companyId IS NULL OR s.company.id = :companyId) AND " +
           "(:mandateId IS NULL OR s.mandate.id = :mandateId) AND " +
           "(:status IS NULL OR s.status = :status)")
    Page<Submission> findByFilters(
        @Param("companyId") UUID companyId,
        @Param("mandateId") UUID mandateId,
        @Param("status") SubmissionStatus status,
        Pageable pageable
    );

    long countByStatus(SubmissionStatus status);

    @Query("SELECT COUNT(s) FROM Submission s WHERE s.createdBy = :userId")
    long countByCreatedBy(@Param("userId") UUID userId);
}
