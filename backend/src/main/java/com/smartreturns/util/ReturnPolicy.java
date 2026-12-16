package com.smartreturns.util;

import java.time.LocalDate;

public final class ReturnPolicy {

    private ReturnPolicy() {
    }

    public static LocalDate windowEnd(LocalDate deliveredDate, int windowDays) {
        return deliveredDate == null ? null : deliveredDate.plusDays(windowDays);
    }

    public static boolean isWithinWindow(LocalDate deliveredDate, LocalDate today, int windowDays) {
        if (deliveredDate == null) {
            return false;
        }
        return !today.isAfter(deliveredDate.plusDays(windowDays));
    }
}
