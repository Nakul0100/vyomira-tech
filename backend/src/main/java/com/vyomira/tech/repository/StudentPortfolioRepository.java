package com.vyomira.tech.repository;

import com.vyomira.tech.entity.StudentPortfolio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface StudentPortfolioRepository extends JpaRepository<StudentPortfolio, UUID> {

    Optional<StudentPortfolio> findBySlug(String slug);

    Optional<StudentPortfolio> findByStudentId(UUID studentId);

    boolean existsBySlug(String slug);
}
