package com.smartreturns.service;

import com.smartreturns.entity.AuditLog;
import com.smartreturns.entity.User;
import com.smartreturns.repository.AuditLogRepository;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogs;

    public void log(User user, String action, String details) {
        AuditLog entry = new AuditLog();
        entry.setUser(user);
        entry.setAction(action);
        entry.setDetails(details != null && details.length() > 500 ? details.substring(0, 500) : details);
        entry.setCreatedAt(LocalDateTime.now());
        auditLogs.save(entry);
    }
}
