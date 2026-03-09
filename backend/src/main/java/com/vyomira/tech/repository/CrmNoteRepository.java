package com.vyomira.tech.repository;

import com.vyomira.tech.entity.CrmNote;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface CrmNoteRepository extends JpaRepository<CrmNote, UUID> {

    Page<CrmNote> findByCompanyIdOrderByCreatedAtDesc(UUID companyId, Pageable pageable);

    Page<CrmNote> findByContactIdOrderByCreatedAtDesc(UUID contactId, Pageable pageable);

    Page<CrmNote> findByMandateIdOrderByCreatedAtDesc(UUID mandateId, Pageable pageable);
}
