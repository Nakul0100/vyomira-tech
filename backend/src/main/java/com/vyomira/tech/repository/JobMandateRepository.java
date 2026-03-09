package com.vyomira.tech.repository;

import com.vyomira.tech.entity.JobMandate;
import com.vyomira.tech.enums.MandateStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface JobMandateRepository extends JpaRepository<JobMandate, UUID> {

    Page<JobMandate> findByCompanyId(UUID companyId, Pageable pageable);

    Page<JobMandate> findByStatus(MandateStatus status, Pageable pageable);

    @Query("SELECT jm FROM JobMandate jm WHERE " +
           "(:companyId IS NULL OR jm.company.id = :companyId) AND " +
           "(:status IS NULL OR jm.status = :status) AND " +
           "(:recruiterId IS NULL OR jm.assignedRecruiter.id = :recruiterId) AND " +
           "(:search IS NULL OR LOWER(jm.title) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(jm.description) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<JobMandate> findByFilters(
        @Param("companyId") UUID companyId,
        @Param("status") MandateStatus status,
        @Param("recruiterId") UUID recruiterId,
        @Param("search") String search,
        Pageable pageable
    );

    long countByStatus(MandateStatus status);
}
