package com.vyomira.tech.service;

import com.vyomira.tech.entity.ActivityLog;
import com.vyomira.tech.enums.ActivityType;
import com.vyomira.tech.repository.ActivityLogRepository;
import com.vyomira.tech.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    @Async
    public void log(ActivityType type, String entityType, UUID entityId, String description,
                    Map<String, Object> metadata, String ipAddress, String userAgent) {
        UUID userId = null;
        try {
            UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
                    .getAuthentication().getPrincipal();
            userId = principal.getId();
        } catch (Exception ignored) {
            // Anonymous action
        }

        ActivityLog log = ActivityLog.builder()
                .userId(userId)
                .activityType(type)
                .entityType(entityType)
                .entityId(entityId)
                .description(description)
                .metadata(metadata)
                .ipAddress(ipAddress)
                .userAgent(userAgent)
                .build();

        activityLogRepository.save(log);
    }

    public Page<ActivityLog> getUserActivity(UUID userId, Pageable pageable) {
        return activityLogRepository.findByUserId(userId, pageable);
    }

    public Page<ActivityLog> getEntityActivity(String entityType, UUID entityId, Pageable pageable) {
        return activityLogRepository.findByEntityTypeAndEntityId(entityType, entityId, pageable);
    }
}
