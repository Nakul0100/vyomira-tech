package com.vyomira.tech.repository;

import com.vyomira.tech.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ResumeRepository extends JpaRepository<Resume, UUID> {

    List<Resume> findByCandidateId(UUID candidateId);

    Optional<Resume> findByCandidateIdAndIsPrimaryTrue(UUID candidateId);

    long countByCandidateId(UUID candidateId);
}
