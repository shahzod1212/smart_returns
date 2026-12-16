package com.smartreturns.dto;

import com.smartreturns.enums.Grade;
import com.smartreturns.enums.HandlingMode;
import com.smartreturns.enums.ReturnReason;
import com.smartreturns.enums.ReturnStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class Dtos {

    private Dtos() {
    }

    public record LoginRequest(
            @NotBlank(message = "Email is required.") String email,
            @NotBlank(message = "Password is required.") String password) {
    }

    public record LoginResponse(String token, String role, String fullName, String email) {
    }

    public record OrderItemResponse(
            Long orderItemId,
            String productName,
            String brand,
            String category,
            String size,
            int quantity,
            BigDecimal unitPrice,
            Long existingReturnId,
            String existingReturnNumber,
            boolean withinWindow,
            LocalDate windowEndsOn) {
    }

    public record OrderResponse(
            Long orderId,
            String orderNumber,
            LocalDateTime orderDate,
            LocalDate deliveredDate,
            BigDecimal totalAmount,
            List<OrderItemResponse> items) {
    }

    public record CreateReturnRequest(
            @NotNull(message = "Order item is required.") Long orderItemId,
            @NotNull(message = "Please select one return reason.") ReturnReason reason,
            @Size(max = 500, message = "The note can have at most 500 characters.") String note) {
    }

    public record ReturnSummary(
            Long returnId,
            String returnNumber,
            String productName,
            String brand,
            String size,
            ReturnReason reason,
            ReturnStatus status,
            LocalDateTime requestDate,
            boolean flagged) {
    }

    public record HistoryEntry(ReturnStatus fromStatus, ReturnStatus toStatus, LocalDateTime changedAt) {
    }

    public record RefundInfo(BigDecimal amount, String status, String type, LocalDateTime refundDate) {
    }

    public record ReturnDetailResponse(
            Long returnId,
            String returnNumber,
            ReturnStatus status,
            ReturnReason reason,
            HandlingMode handlingMode,
            LocalDateTime requestDate,
            String orderNumber,
            String customerName,
            String productName,
            String brand,
            String category,
            String size,
            String labelCode,
            String trackingNumber,
            LocalDateTime droppedOffAt,
            LocalDateTime receivedAt,
            boolean inSupportQueue,
            String note,
            Grade grade,
            String gradeNote,
            LocalDateTime gradedAt,
            RefundInfo refund,
            List<HistoryEntry> history) {
    }

    public record GradeRequest(
            @NotNull(message = "Please select a grade.") Grade grade,
            @Size(max = 500, message = "The note can have at most 500 characters.") String note) {
    }

    public record GradeResult(String message, ReturnStatus status, Grade grade, boolean flaggedForSupport) {
    }

    public record ActionResult(String message, ReturnStatus status) {
    }

    public record WarehouseQueueItem(
            Long returnId,
            String returnNumber,
            String productName,
            String brand,
            String category,
            String size,
            ReturnReason reason,
            ReturnStatus status,
            LocalDateTime requestDate,
            LocalDateTime receivedAt) {
    }

    public record WarehouseQueueResponse(
            List<WarehouseQueueItem> inTransit,
            List<WarehouseQueueItem> awaitingInspection) {
    }

    public record WarehouseHistoryItem(
            Long returnId,
            String returnNumber,
            String productName,
            String size,
            Grade grade,
            LocalDateTime gradedAt,
            Double hoursToGrade,
            String note) {
    }

    public record SupportQueueItem(
            Long returnId,
            String returnNumber,
            String customerName,
            String productName,
            Grade grade,
            LocalDateTime gradedAt,
            String note,
            ReturnStatus status,
            boolean flagged) {
    }

    public record SettingResponse(int returnWindowDays) {
    }

    public record SettingUpdateRequest(
            @NotNull(message = "Return window is required.")
            @Min(value = 1, message = "The return window must be at least 1 day.")
            @Max(value = 365, message = "The return window can be at most 365 days.") Integer returnWindowDays) {
    }

    public record WeeklyReportRow(String reason, String brand, String category, String size, long count) {
    }

    public record SizeFitTop(String brand, String category, String size, long count, long tooSmallCount) {
    }

    public record HandlingRow(String mode, long count) {
    }

    public record KpiResponse(
            double orderReturnRate,
            double sizeFitShare,
            double selfServiceRate,
            Double medianTimeToGradeHours,
            double resellableRestockRate,
            long totalOrders,
            long returnedOrders,
            long totalReturns,
            long sizeFitReturns,
            long gradedCount) {
    }

    public record TrendPoint(String label, long orders, long returns, double rate) {
    }
}
