package com.vyomira.tech.repository;

import com.vyomira.tech.entity.ActivityLog;
import com.vyomira.tech.enums.ActivityType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, UUID> {

    Page<ActivityLog> findByUserId(UUID userId, Pageable pageable);

    Page<ActivityLog> findByActivityType(ActivityType activityType, Pageable pageable);

    Page<ActivityLog> findByEntityTypeAndEntityId(String entityType, UUID entityId, Pageable pageable);
}
