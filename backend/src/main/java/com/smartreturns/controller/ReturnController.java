package com.smartreturns.controller;

import com.smartreturns.dto.Dtos.CreateReturnRequest;
import com.smartreturns.dto.Dtos.ReturnDetailResponse;
import com.smartreturns.dto.Dtos.ReturnSummary;
import com.smartreturns.security.AuthUser;
import com.smartreturns.service.ReturnService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/returns")
@RequiredArgsConstructor
public class ReturnController {

    private final ReturnService returnService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReturnDetailResponse create(@AuthenticationPrincipal AuthUser user, @Valid @RequestBody CreateReturnRequest request) {
        return returnService.create(user.id(), request);
    }

    @GetMapping
    public List<ReturnSummary> list(@AuthenticationPrincipal AuthUser user) {
        return returnService.listForCustomer(user.id());
    }

    @GetMapping("/{id}")
    public ReturnDetailResponse get(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return returnService.getForCustomer(user.id(), id);
    }

    @PostMapping("/{id}/simulate-dropoff")
    public ReturnDetailResponse simulateDropOff(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return returnService.simulateDropOff(user.id(), id);
    }
}
