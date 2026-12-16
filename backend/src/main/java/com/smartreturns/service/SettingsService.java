package com.smartreturns.service;

import com.smartreturns.entity.AppSetting;
import com.smartreturns.repository.AppSettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SettingsService {

    public static final String RETURN_WINDOW_KEY = "return_window_days";
    private static final int DEFAULT_WINDOW_DAYS = 14;

    private final AppSettingRepository settings;

    @Transactional(readOnly = true)
    public int getReturnWindowDays() {
        return settings.findById(RETURN_WINDOW_KEY)
                .map(setting -> Integer.parseInt(setting.getSettingValue()))
                .orElse(DEFAULT_WINDOW_DAYS);
    }

    @Transactional
    public int updateReturnWindowDays(int days) {
        AppSetting setting = settings.findById(RETURN_WINDOW_KEY).orElseGet(() -> {
            AppSetting created = new AppSetting();
            created.setSettingKey(RETURN_WINDOW_KEY);
            return created;
        });
        setting.setSettingValue(String.valueOf(days));
        settings.save(setting);
        return days;
    }
}
