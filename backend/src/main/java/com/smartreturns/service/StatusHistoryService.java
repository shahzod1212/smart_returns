package com.smartreturns.service;

import com.smartreturns.entity.ReturnRequest;
import com.smartreturns.entity.ReturnStatusHistory;
import com.smartreturns.entity.User;
import com.smartreturns.enums.ReturnStatus;
import com.smartreturns.repository.ReturnStatusHistoryRepository;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class StatusHistoryService {

    private final ReturnStatusHistoryRepository history;

    public void record(ReturnRequest request, ReturnStatus from, ReturnStatus to, User changedBy) {
        ReturnStatusHistory entry = new ReturnStatusHistory();
        entry.setReturnRequest(request);
        entry.setFromStatus(from);
        entry.setToStatus(to);
        entry.setChangedBy(changedBy);
        entry.setChangedAt(LocalDateTime.now());
        history.save(entry);
    }
}
