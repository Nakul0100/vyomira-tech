package com.vyomira.tech.repository;

import com.vyomira.tech.entity.PipelineEntry;
import com.vyomira.tech.enums.PipelineStageType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PipelineEntryRepository extends JpaRepository<PipelineEntry, UUID> {

    List<PipelineEntry> findByMandateId(UUID mandateId);

    List<PipelineEntry> findByMandateIdAndStage(UUID mandateId, PipelineStageType stage);

    List<PipelineEntry> findByCandidateId(UUID candidateId);

    Optional<PipelineEntry> findByCandidateIdAndMandateId(UUID candidateId, UUID mandateId);

    @Query("SELECT pe.stage, COUNT(pe) FROM PipelineEntry pe WHERE pe.mandate.id = :mandateId GROUP BY pe.stage")
    List<Object[]> countByMandateGroupedByStage(@Param("mandateId") UUID mandateId);

    long countByStage(PipelineStageType stage);
}
