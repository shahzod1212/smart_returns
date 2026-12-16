package com.smartreturns.controller;

import com.smartreturns.dto.Dtos.SettingResponse;
import com.smartreturns.dto.Dtos.SettingUpdateRequest;
import com.smartreturns.security.AuthUser;
import com.smartreturns.service.SupportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SettingsController {

    private final SupportService supportService;

    @GetMapping("/return-window")
    public SettingResponse get() {
        return supportService.getWindow();
    }

    @PutMapping("/return-window")
    public SettingResponse update(@AuthenticationPrincipal AuthUser user, @Valid @RequestBody SettingUpdateRequest request) {
        return supportService.updateWindow(user.id(), request.returnWindowDays());
    }
}
