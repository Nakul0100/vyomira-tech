package com.vyomira.tech.repository;

import com.vyomira.tech.entity.Candidate;
import com.vyomira.tech.enums.CandidateStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CandidateRepository extends JpaRepository<Candidate, UUID> {

    Optional<Candidate> findByEmail(String email);

    Optional<Candidate> findByPhone(String phone);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);

    Page<Candidate> findByStatus(CandidateStatus status, Pageable pageable);

    Page<Candidate> findByAssignedRecruiterId(UUID recruiterId, Pageable pageable);

    @Query("SELECT c FROM Candidate c WHERE " +
           "(:status IS NULL OR c.status = :status) AND " +
           "(:recruiterId IS NULL OR c.assignedRecruiter.id = :recruiterId) AND " +
           "(:minExp IS NULL OR c.experienceYears >= :minExp) AND " +
           "(:maxExp IS NULL OR c.experienceYears <= :maxExp) AND " +
           "(:search IS NULL OR LOWER(c.firstName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(c.lastName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(c.email) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(c.currentCompany) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(c.currentRole) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Candidate> findByFilters(
        @Param("status") CandidateStatus status,
        @Param("recruiterId") UUID recruiterId,
        @Param("minExp") BigDecimal minExp,
        @Param("maxExp") BigDecimal maxExp,
        @Param("search") String search,
        Pageable pageable
    );

    @Query("SELECT c FROM Candidate c WHERE " +
           "LOWER(c.email) = LOWER(:email) OR " +
           "c.phone = :phone OR " +
           "(LOWER(c.firstName) = LOWER(:firstName) AND LOWER(c.lastName) = LOWER(:lastName))")
    List<Candidate> findDuplicates(
        @Param("email") String email,
        @Param("phone") String phone,
        @Param("firstName") String firstName,
        @Param("lastName") String lastName
    );

    long countByStatus(CandidateStatus status);

    @Query("SELECT COUNT(c) FROM Candidate c WHERE c.assignedRecruiter.id = :recruiterId")
    long countByRecruiterId(@Param("recruiterId") UUID recruiterId);
}
