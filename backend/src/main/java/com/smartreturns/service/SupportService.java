package com.smartreturns.service;

import com.smartreturns.dto.Dtos.ActionResult;
import com.smartreturns.dto.Dtos.SettingResponse;
import com.smartreturns.dto.Dtos.SupportQueueItem;
import com.smartreturns.entity.InspectionGrade;
import com.smartreturns.entity.OrderItem;
import com.smartreturns.entity.Refund;
import com.smartreturns.entity.ReturnRequest;
import com.smartreturns.entity.User;
import com.smartreturns.enums.ReturnStatus;
import com.smartreturns.exception.ConflictException;
import com.smartreturns.exception.NotFoundException;
import com.smartreturns.repository.InspectionGradeRepository;
import com.smartreturns.repository.RefundRepository;
import com.smartreturns.repository.ReturnRequestRepository;
import com.smartreturns.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SupportService {

    private final ReturnRequestRepository returns;
    private final InspectionGradeRepository grades;
    private final RefundRepository refunds;
    private final UserRepository users;
    private final SettingsService settings;
    private final AuditService audit;
    private final StatusHistoryService history;

    @Transactional(readOnly = true)
    public List<SupportQueueItem> queue() {
        return returns.findSupportQueue(ReturnStatus.REFUND_PENDING, ReturnStatus.REFUNDED).stream().map(request -> {
            Optional<InspectionGrade> grade = grades.findByReturnId(request.getId());
            return new SupportQueueItem(
                    request.getId(),
                    request.getReturnNumber(),
                    request.getCustomer().getFullName(),
                    request.getProduct().getName() + " (" + request.getProduct().getSize() + ")",
                    grade.map(InspectionGrade::getGrade).orElse(null),
                    grade.map(InspectionGrade::getGradedAt).orElse(null),
                    grade.map(InspectionGrade::getNote).orElse(null),
                    request.getStatus(),
                    request.isInSupportQueue());
        }).toList();
    }

    @Transactional
    public ActionResult releaseRefund(Long supportId, Long returnId) {
        User support = users.findById(supportId).orElseThrow(() -> new NotFoundException("User not found."));
        ReturnRequest request = returns.findByIdForUpdate(returnId)
                .orElseThrow(() -> new NotFoundException("Return not found."));
        boolean legacyFlaggedReturn = request.getStatus() == ReturnStatus.AWAITING_INSPECTION && request.isInSupportQueue();
        if (request.getStatus() != ReturnStatus.REFUND_PENDING && !legacyFlaggedReturn) {
            throw new ConflictException("A refund can only be released after inspection and before it has been paid.");
        }
        InspectionGrade grade = grades.findByReturnId(returnId)
                .orElseThrow(() -> new ConflictException("An inspection grade is required before releasing a refund."));
        if (refunds.findByReturnId(returnId).isPresent()) {
            throw new ConflictException("A refund has already been released for this return.");
        }
        if (legacyFlaggedReturn) {
            request.setStatus(ReturnStatus.REFUND_PENDING);
            history.record(request, ReturnStatus.AWAITING_INSPECTION, ReturnStatus.REFUND_PENDING, support);
        }

        OrderItem item = request.getOrderItem();
        BigDecimal amount = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
        LocalDateTime now = LocalDateTime.now();
        Refund refund = new Refund();
        refund.setReturnRequest(request);
        refund.setAmount(amount);
        refund.setType("AFTER_INSPECTION");
        refund.setStatus("REFUNDED");
        refund.setRefundDate(now);
        refunds.save(refund);

        request.setStatus(ReturnStatus.REFUNDED);
        request.setInSupportQueue(false);
        request.setUpdatedAt(now);
        history.record(request, ReturnStatus.REFUND_PENDING, ReturnStatus.REFUNDED, support);
        audit.log(support, "REFUND_RELEASED",
                "Return " + request.getReturnNumber() + " refunded " + amount + " after " + grade.getGrade() + " inspection");
        return new ActionResult("Refund released and recorded.", request.getStatus());
    }

    @Transactional(readOnly = true)
    public SettingResponse getWindow() {
        return new SettingResponse(settings.getReturnWindowDays());
    }

    @Transactional
    public SettingResponse updateWindow(Long userId, int days) {
        User user = users.findById(userId).orElseThrow(() -> new NotFoundException("User not found."));
        int saved = settings.updateReturnWindowDays(days);
        audit.log(user, "RETURN_WINDOW_CHANGED", "Return window set to " + saved + " days");
        return new SettingResponse(saved);
    }
}
