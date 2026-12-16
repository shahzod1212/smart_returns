package com.smartreturns.service;

import com.smartreturns.dto.Dtos.OrderItemResponse;
import com.smartreturns.dto.Dtos.OrderResponse;
import com.smartreturns.entity.CustomerOrder;
import com.smartreturns.entity.OrderItem;
import com.smartreturns.entity.ReturnRequest;
import com.smartreturns.enums.ReturnStatus;
import com.smartreturns.repository.OrderRepository;
import com.smartreturns.repository.ReturnRequestRepository;
import com.smartreturns.util.ReturnPolicy;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orders;
    private final ReturnRequestRepository returns;
    private final SettingsService settings;

    @Transactional(readOnly = true)
    public List<OrderResponse> listForCustomer(Long customerId) {
        int window = settings.getReturnWindowDays();
        LocalDate today = LocalDate.now();
        Map<Long, ReturnRequest> openByItem = new HashMap<>();
        for (ReturnRequest request : returns.listForCustomer(customerId)) {
            if (request.getStatus() != ReturnStatus.REJECTED && request.getStatus() != ReturnStatus.CLOSED) {
                openByItem.putIfAbsent(request.getOrderItem().getId(), request);
            }
        }
        return orders.listForCustomer(customerId).stream().map(order -> toResponse(order, openByItem, window, today)).toList();
    }

    private OrderResponse toResponse(CustomerOrder order, Map<Long, ReturnRequest> openByItem, int window, LocalDate today) {
        List<OrderItemResponse> items = order.getItems().stream().map(item -> {
            ReturnRequest existing = openByItem.get(item.getId());
            return toItem(order, item, existing, window, today);
        }).toList();
        return new OrderResponse(order.getId(), order.getOrderNumber(), order.getOrderDate(), order.getDeliveredDate(),
                order.getTotalAmount(), items);
    }

    private OrderItemResponse toItem(CustomerOrder order, OrderItem item, ReturnRequest existing, int window, LocalDate today) {
        return new OrderItemResponse(
                item.getId(),
                item.getProduct().getName(),
                item.getProduct().getBrand(),
                item.getProduct().getCategory(),
                item.getProduct().getSize(),
                item.getQuantity(),
                item.getUnitPrice(),
                existing == null ? null : existing.getId(),
                existing == null ? null : existing.getReturnNumber(),
                ReturnPolicy.isWithinWindow(order.getDeliveredDate(), today, window),
                ReturnPolicy.windowEnd(order.getDeliveredDate(), window));
    }
}
