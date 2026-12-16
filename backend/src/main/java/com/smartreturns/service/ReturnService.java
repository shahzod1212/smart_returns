package com.smartreturns.service;

import com.smartreturns.dto.Dtos.CreateReturnRequest;
import com.smartreturns.dto.Dtos.HistoryEntry;
import com.smartreturns.dto.Dtos.RefundInfo;
import com.smartreturns.dto.Dtos.ReturnDetailResponse;
import com.smartreturns.dto.Dtos.ReturnSummary;
import com.smartreturns.entity.CustomerOrder;
import com.smartreturns.entity.InspectionGrade;
import com.smartreturns.entity.OrderItem;
import com.smartreturns.entity.Product;
import com.smartreturns.entity.ReturnRequest;
import com.smartreturns.entity.User;
import com.smartreturns.enums.HandlingMode;
import com.smartreturns.enums.ReturnStatus;
import com.smartreturns.exception.BusinessRuleException;
import com.smartreturns.exception.ForbiddenException;
import com.smartreturns.exception.NotFoundException;
import com.smartreturns.repository.InspectionGradeRepository;
import com.smartreturns.repository.OrderItemRepository;
import com.smartreturns.repository.RefundRepository;
import com.smartreturns.repository.ReturnRequestRepository;
import com.smartreturns.repository.ReturnStatusHistoryRepository;
import com.smartreturns.repository.UserRepository;
import com.smartreturns.util.ReturnPolicy;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReturnService {

    private static final List<ReturnStatus> CLOSED_STATUSES = List.of(ReturnStatus.REJECTED, ReturnStatus.CLOSED);

    private final ReturnRequestRepository returns;
    private final OrderItemRepository orderItems;
    private final UserRepository users;
    private final InspectionGradeRepository grades;
    private final RefundRepository refunds;
    private final ReturnStatusHistoryRepository historyRepository;
    private final SettingsService settings;
    private final StatusHistoryService history;
    private final AuditService audit;

    @Transactional(noRollbackFor = BusinessRuleException.class)
    public ReturnDetailResponse create(Long customerId, CreateReturnRequest request) {
        User customer = users.findById(customerId).orElseThrow(() -> new NotFoundException("User not found."));
        OrderItem item = orderItems.findById(request.orderItemId())
                .orElseThrow(() -> new NotFoundException("Order item not found."));
        CustomerOrder order = item.getOrder();
        if (!order.getCustomer().getId().equals(customerId)) {
            throw new ForbiddenException("You can only return your own items.");
        }
        if (returns.countOpenForItem(item.getId(), CLOSED_STATUSES) > 0) {
            throw new BusinessRuleException("A return already exists for this item.");
        }
        LocalDate delivered = order.getDeliveredDate();
        if (delivered == null) {
            throw new BusinessRuleException("This item has not been delivered yet, so it cannot be returned.");
        }
        int window = settings.getReturnWindowDays();
        if (!ReturnPolicy.isWithinWindow(delivered, LocalDate.now(), window)) {
            audit.log(customer, "RETURN_BLOCKED", "Order " + order.getOrderNumber() + ", item " + item.getId()
                    + " is outside the " + window + "-day return window (delivered " + delivered + ")");
            throw new BusinessRuleException("The return window of " + window
                    + " days expired for this item (delivered on " + delivered + ").");
        }

        LocalDateTime now = LocalDateTime.now();
        ReturnRequest created = new ReturnRequest();
        created.setReturnNumber("TMP-" + UUID.randomUUID().toString().substring(0, 8));
        created.setOrder(order);
        created.setOrderItem(item);
        created.setProduct(item.getProduct());
        created.setCustomer(customer);
        created.setReturnReason(request.reason());
        created.setStatus(ReturnStatus.LABEL_ISSUED);
        created.setHandlingMode(HandlingMode.SELF_SERVICE);
        created.setRequestDate(now);
        created.setLabelCode("LBL-" + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase());
        created.setTrackingNumber("KZ" + ThreadLocalRandom.current().nextLong(1_000_000_000L, 10_000_000_000L));
        created.setInSupportQueue(false);
        created.setNote(request.note() == null || request.note().isBlank() ? null : request.note().trim());
        created.setCreatedAt(now);
        created.setUpdatedAt(now);
        created = returns.saveAndFlush(created);
        created.setReturnNumber(String.format("RET-%06d", created.getId()));

        history.record(created, null, ReturnStatus.REQUESTED, customer);
        history.record(created, ReturnStatus.REQUESTED, ReturnStatus.LABEL_ISSUED, customer);
        return toDetail(created);
    }

    @Transactional(readOnly = true)
    public List<ReturnSummary> listForCustomer(Long customerId) {
        return returns.listForCustomer(customerId).stream().map(this::toSummary).toList();
    }

    @Transactional(readOnly = true)
    public ReturnDetailResponse getForCustomer(Long customerId, Long returnId) {
        return toDetail(loadOwned(customerId, returnId));
    }

    @Transactional
    public ReturnDetailResponse simulateDropOff(Long customerId, Long returnId) {
        ReturnRequest request = loadOwned(customerId, returnId);
        if (request.getStatus() != ReturnStatus.LABEL_ISSUED) {
            throw new BusinessRuleException("Drop-off can only be simulated while the status is Label issued.");
        }
        User customer = users.findById(customerId).orElseThrow(() -> new NotFoundException("User not found."));
        LocalDateTime now = LocalDateTime.now();
        request.setStatus(ReturnStatus.IN_TRANSIT);
        request.setDroppedOffAt(now);
        request.setUpdatedAt(now);
        history.record(request, ReturnStatus.LABEL_ISSUED, ReturnStatus.IN_TRANSIT, customer);
        return toDetail(request);
    }

    @Transactional(readOnly = true)
    public ReturnDetailResponse detailForStaff(Long returnId) {
        ReturnRequest request = returns.findById(returnId).orElseThrow(() -> new NotFoundException("Return not found."));
        return toDetail(request);
    }

    public ReturnDetailResponse toDetail(ReturnRequest request) {
        Product product = request.getProduct();
        Optional<InspectionGrade> grade = grades.findByReturnId(request.getId());
        RefundInfo refund = refunds.findByReturnId(request.getId())
                .map(found -> new RefundInfo(found.getAmount(), found.getStatus(), found.getType(), found.getRefundDate()))
                .orElse(null);
        List<HistoryEntry> entries = historyRepository.listForReturn(request.getId()).stream()
                .map(h -> new HistoryEntry(h.getFromStatus(), h.getToStatus(), h.getChangedAt()))
                .toList();
        return new ReturnDetailResponse(
                request.getId(),
                request.getReturnNumber(),
                request.getStatus(),
                request.getReturnReason(),
                request.getHandlingMode(),
                request.getRequestDate(),
                request.getOrder().getOrderNumber(),
                request.getCustomer().getFullName(),
                product.getName(),
                product.getBrand(),
                product.getCategory(),
                product.getSize(),
                request.getLabelCode(),
                request.getTrackingNumber(),
                request.getDroppedOffAt(),
                request.getReceivedAt(),
                request.isInSupportQueue(),
                request.getNote(),
                grade.map(InspectionGrade::getGrade).orElse(null),
                grade.map(InspectionGrade::getNote).orElse(null),
                grade.map(InspectionGrade::getGradedAt).orElse(null),
                refund,
                entries);
    }

    private ReturnSummary toSummary(ReturnRequest request) {
        Product product = request.getProduct();
        return new ReturnSummary(
                request.getId(),
                request.getReturnNumber(),
                product.getName(),
                product.getBrand(),
                product.getSize(),
                request.getReturnReason(),
                request.getStatus(),
                request.getRequestDate(),
                request.isInSupportQueue());
    }

    private ReturnRequest loadOwned(Long customerId, Long returnId) {
        ReturnRequest request = returns.findById(returnId).orElseThrow(() -> new NotFoundException("Return not found."));
        if (!request.getCustomer().getId().equals(customerId)) {
            throw new ForbiddenException("You can only view your own returns.");
        }
        return request;
    }
}
