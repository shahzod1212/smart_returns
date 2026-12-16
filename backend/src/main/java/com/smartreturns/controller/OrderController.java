package com.smartreturns.controller;

import com.smartreturns.dto.Dtos.OrderResponse;
import com.smartreturns.security.AuthUser;
import com.smartreturns.service.OrderService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @GetMapping
    public List<OrderResponse> list(@AuthenticationPrincipal AuthUser user) {
        return orderService.listForCustomer(user.id());
    }
}
