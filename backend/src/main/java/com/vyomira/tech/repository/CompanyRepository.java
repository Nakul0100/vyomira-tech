package com.vyomira.tech.repository;

import com.vyomira.tech.entity.Company;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface CompanyRepository extends JpaRepository<Company, UUID> {

    @Query("SELECT c FROM Company c WHERE " +
           "(:isActive IS NULL OR c.isActive = :isActive) AND " +
           "(:industry IS NULL OR c.industry = :industry) AND " +
           "(:salesId IS NULL OR c.assignedSales.id = :salesId) AND " +
           "(:search IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(c.industry) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Company> findByFilters(
        @Param("isActive") Boolean isActive,
        @Param("industry") String industry,
        @Param("salesId") UUID salesId,
        @Param("search") String search,
        Pageable pageable
    );

    long countByIsActive(boolean isActive);
}
