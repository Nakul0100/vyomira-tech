package com.vyomira.tech.repository;

import com.vyomira.tech.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface StudentRepository extends JpaRepository<Student, UUID> {

    Optional<Student> findByEmail(String email);

    boolean existsByEmail(String email);

    Page<Student> findByCoachId(UUID coachId, Pageable pageable);

    @Query("SELECT s FROM Student s WHERE " +
           "(:coachId IS NULL OR s.coach.id = :coachId) AND " +
           "(:batch IS NULL OR s.batch = :batch) AND " +
           "(:status IS NULL OR s.status = :status) AND " +
           "(:search IS NULL OR LOWER(s.firstName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(s.lastName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(s.email) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Student> findByFilters(
        @Param("coachId") UUID coachId,
        @Param("batch") String batch,
        @Param("status") String status,
        @Param("search") String search,
        Pageable pageable
    );
}
