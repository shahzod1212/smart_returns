package com.smartreturns.controller;

import com.smartreturns.dto.Dtos.ActionResult;
import com.smartreturns.dto.Dtos.GradeRequest;
import com.smartreturns.dto.Dtos.GradeResult;
import com.smartreturns.dto.Dtos.ReturnDetailResponse;
import com.smartreturns.dto.Dtos.WarehouseHistoryItem;
import com.smartreturns.dto.Dtos.WarehouseQueueResponse;
import com.smartreturns.security.AuthUser;
import com.smartreturns.service.ReturnService;
import com.smartreturns.service.WarehouseService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/warehouse")
@RequiredArgsConstructor
public class WarehouseController {

    private final WarehouseService warehouseService;
    private final ReturnService returnService;

    @GetMapping("/queue")
    public WarehouseQueueResponse queue() {
        return warehouseService.queue();
    }

    @GetMapping("/returns/{id}")
    public ReturnDetailResponse detail(@PathVariable Long id) {
        return returnService.detailForStaff(id);
    }

    @PostMapping("/returns/{id}/receive")
    public ActionResult receive(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return warehouseService.receive(user.id(), id);
    }

    @PostMapping("/returns/{id}/grade")
    public GradeResult grade(@AuthenticationPrincipal AuthUser user, @PathVariable Long id,
                             @Valid @RequestBody GradeRequest request) {
        return warehouseService.grade(user.id(), id, request);
    }

    @GetMapping("/history")
    public List<WarehouseHistoryItem> history() {
        return warehouseService.history();
    }
}
