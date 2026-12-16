package com.smartreturns.service;

import com.smartreturns.dto.Dtos.ActionResult;
import com.smartreturns.dto.Dtos.GradeRequest;
import com.smartreturns.dto.Dtos.GradeResult;
import com.smartreturns.dto.Dtos.WarehouseHistoryItem;
import com.smartreturns.dto.Dtos.WarehouseQueueItem;
import com.smartreturns.dto.Dtos.WarehouseQueueResponse;
import com.smartreturns.entity.InspectionGrade;
import com.smartreturns.entity.Product;
import com.smartreturns.entity.ReturnRequest;
import com.smartreturns.entity.User;
import com.smartreturns.enums.ReturnStatus;
import com.smartreturns.exception.ConflictException;
import com.smartreturns.exception.NotFoundException;
import com.smartreturns.repository.InspectionGradeRepository;
import com.smartreturns.repository.ProductRepository;
import com.smartreturns.repository.ReturnRequestRepository;
import com.smartreturns.repository.UserRepository;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class WarehouseService {

    private final ReturnRequestRepository returns;
    private final InspectionGradeRepository grades;
    private final ProductRepository products;
    private final UserRepository users;
    private final StatusHistoryService history;
    private final AuditService audit;

    @Transactional(readOnly = true)
    public WarehouseQueueResponse queue() {
        List<WarehouseQueueItem> inTransit = returns.findUngradedByStatus(ReturnStatus.IN_TRANSIT).stream()
                .map(this::toQueueItem).toList();
        List<WarehouseQueueItem> awaiting = returns.findUngradedByStatus(ReturnStatus.AWAITING_INSPECTION).stream()
                .map(this::toQueueItem).toList();
        return new WarehouseQueueResponse(inTransit, awaiting);
    }

    @Transactional
    public ActionResult receive(Long staffId, Long returnId) {
        User staff = users.findById(staffId).orElseThrow(() -> new NotFoundException("User not found."));
        ReturnRequest request = returns.findById(returnId).orElseThrow(() -> new NotFoundException("Return not found."));
        if (request.getStatus() != ReturnStatus.IN_TRANSIT) {
            throw new ConflictException("Only parcels that are in transit can be marked as received.");
        }
        LocalDateTime now = LocalDateTime.now();
        request.setStatus(ReturnStatus.AWAITING_INSPECTION);
        request.setReceivedAt(now);
        request.setUpdatedAt(now);
        history.record(request, ReturnStatus.IN_TRANSIT, ReturnStatus.AWAITING_INSPECTION, staff);
        return new ActionResult("Parcel received. It is now awaiting inspection.", request.getStatus());
    }

    @Transactional
    public GradeResult grade(Long staffId, Long returnId, GradeRequest gradeRequest) {
        User staff = users.findById(staffId).orElseThrow(() -> new NotFoundException("User not found."));
        ReturnRequest request = returns.findById(returnId).orElseThrow(() -> new NotFoundException("Return not found."));
        if (grades.findByReturnId(returnId).isPresent()) {
            throw new ConflictException("This return has already been graded.");
        }
        if (request.getStatus() != ReturnStatus.AWAITING_INSPECTION) {
            throw new ConflictException("Only returns that are awaiting inspection can be graded.");
        }

        LocalDateTime now = LocalDateTime.now();
        InspectionGrade grade = new InspectionGrade();
        grade.setReturnRequest(request);
        grade.setGrade(gradeRequest.grade());
        grade.setNote(gradeRequest.note() == null || gradeRequest.note().isBlank() ? null : gradeRequest.note().trim());
        grade.setGradedBy(staff);
        grade.setGradedAt(now);

        request.setStatus(ReturnStatus.REFUND_PENDING);
        history.record(request, ReturnStatus.AWAITING_INSPECTION, ReturnStatus.REFUND_PENDING, staff);

        String message = "";
        boolean flagged = false;
        switch (gradeRequest.grade()) {
            case RESELLABLE -> {
                Product product = request.getProduct();
                product.setStockAvailable(product.getStockAvailable() + 1);
                products.save(product);
                grade.setRestockedAt(now);
                message = "Item restocked. The refund is ready for Support to release.";
            }
            case REFURBISH -> message = "Item held outside sale for refurbishment. The refund is ready for Support to release.";
            case DAMAGED -> {
                request.setInSupportQueue(true);
                flagged = true;
                message = "Item recorded as damaged and sent to Support for review and refund release.";
            }
        }
        request.setUpdatedAt(now);
        grades.save(grade);
        return new GradeResult(message, request.getStatus(), gradeRequest.grade(), flagged);
    }

    @Transactional(readOnly = true)
    public List<WarehouseHistoryItem> history() {
        return grades.listNewestFirst().stream().map(grade -> {
            ReturnRequest request = grade.getReturnRequest();
            Double hours = null;
            if (request.getReceivedAt() != null) {
                long minutes = Duration.between(request.getReceivedAt(), grade.getGradedAt()).toMinutes();
                hours = Math.round(minutes / 6.0) / 10.0;
            }
            return new WarehouseHistoryItem(
                    request.getId(),
                    request.getReturnNumber(),
                    request.getProduct().getName(),
                    request.getProduct().getSize(),
                    grade.getGrade(),
                    grade.getGradedAt(),
                    hours,
                    grade.getNote());
        }).toList();
    }

    private WarehouseQueueItem toQueueItem(ReturnRequest request) {
        Product product = request.getProduct();
        return new WarehouseQueueItem(
                request.getId(),
                request.getReturnNumber(),
                product.getName(),
                product.getBrand(),
                product.getCategory(),
                product.getSize(),
                request.getReturnReason(),
                request.getStatus(),
                request.getRequestDate(),
                request.getReceivedAt());
    }
}
