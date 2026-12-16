package com.smartreturns.controller;

import com.smartreturns.dto.Dtos.SupportQueueItem;
import com.smartreturns.dto.Dtos.ActionResult;
import com.smartreturns.security.AuthUser;
import com.smartreturns.service.SupportService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/support")
@RequiredArgsConstructor
public class SupportController {

    private final SupportService supportService;

    @GetMapping("/queue")
    public List<SupportQueueItem> queue() {
        return supportService.queue();
    }

    @PostMapping("/returns/{id}/release-refund")
    public ActionResult releaseRefund(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return supportService.releaseRefund(user.id(), id);
    }
}
