package com.smartreturns.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.smartreturns.dto.Dtos.ActionResult;
import com.smartreturns.entity.InspectionGrade;
import com.smartreturns.entity.OrderItem;
import com.smartreturns.entity.Refund;
import com.smartreturns.entity.ReturnRequest;
import com.smartreturns.entity.User;
import com.smartreturns.enums.Grade;
import com.smartreturns.enums.ReturnStatus;
import com.smartreturns.exception.ConflictException;
import com.smartreturns.repository.InspectionGradeRepository;
import com.smartreturns.repository.RefundRepository;
import com.smartreturns.repository.ReturnRequestRepository;
import com.smartreturns.repository.UserRepository;
import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class SupportServiceTest {

    @Mock
    private ReturnRequestRepository returns;

    @Mock
    private InspectionGradeRepository grades;

    @Mock
    private RefundRepository refunds;

    @Mock
    private UserRepository users;

    @Mock
    private SettingsService settings;

    @Mock
    private AuditService audit;

    @Mock
    private StatusHistoryService history;

    private SupportService supportService;
    private User support;
    private ReturnRequest request;
    private InspectionGrade grade;

    @BeforeEach
    void setUp() {
        supportService = new SupportService(returns, grades, refunds, users, settings, audit, history);
        support = new User();
        support.setId(7L);

        request = new ReturnRequest();
        request.setId(42L);
        request.setReturnNumber("RET-000042");
        request.setStatus(ReturnStatus.REFUND_PENDING);
        request.setInSupportQueue(true);
        OrderItem item = new OrderItem();
        item.setUnitPrice(new BigDecimal("25.50"));
        item.setQuantity(2);
        request.setOrderItem(item);

        grade = new InspectionGrade();
        grade.setGrade(Grade.DAMAGED);

        when(users.findById(7L)).thenReturn(Optional.of(support));
        when(returns.findByIdForUpdate(42L)).thenReturn(Optional.of(request));
        when(grades.findByReturnId(42L)).thenReturn(Optional.of(grade));
    }

    @Test
    void releasesOneRefundAfterInspectionAndAuditsTheStatusChange() {
        when(refunds.findByReturnId(42L)).thenReturn(Optional.empty());
        when(refunds.save(any(Refund.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ActionResult result = supportService.releaseRefund(7L, 42L);

        assertEquals(ReturnStatus.REFUNDED, result.status());
        assertEquals(ReturnStatus.REFUNDED, request.getStatus());
        org.junit.jupiter.api.Assertions.assertFalse(request.isInSupportQueue());
        ArgumentCaptor<Refund> refundCaptor = ArgumentCaptor.forClass(Refund.class);
        verify(refunds).save(refundCaptor.capture());
        assertEquals(new BigDecimal("51.00"), refundCaptor.getValue().getAmount());
        assertEquals("AFTER_INSPECTION", refundCaptor.getValue().getType());
        verify(history).record(request, ReturnStatus.REFUND_PENDING, ReturnStatus.REFUNDED, support);
        verify(audit).log(support, "REFUND_RELEASED",
                "Return RET-000042 refunded 51.00 after DAMAGED inspection");
    }

    @Test
    void rejectsDuplicateRefundRelease() {
        when(refunds.findByReturnId(42L)).thenReturn(Optional.of(new Refund()));

        assertThrows(ConflictException.class, () -> supportService.releaseRefund(7L, 42L));

        assertEquals(ReturnStatus.REFUND_PENDING, request.getStatus());
    }

    @Test
    void advancesLegacyFlaggedReturnsBeforeReleasingRefund() {
        request.setStatus(ReturnStatus.AWAITING_INSPECTION);
        when(refunds.findByReturnId(42L)).thenReturn(Optional.empty());
        when(refunds.save(any(Refund.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ActionResult result = supportService.releaseRefund(7L, 42L);

        assertEquals(ReturnStatus.REFUNDED, result.status());
        verify(history).record(request, ReturnStatus.AWAITING_INSPECTION, ReturnStatus.REFUND_PENDING, support);
        verify(history).record(request, ReturnStatus.REFUND_PENDING, ReturnStatus.REFUNDED, support);
    }
}
