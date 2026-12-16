package com.smartreturns.util;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class ReturnPolicyTest {

    private final LocalDate today = LocalDate.of(2026, 12, 17);

    @Test
    void itemDeliveredThreeDaysAgoIsInsideFourteenDayWindow() {
        assertTrue(ReturnPolicy.isWithinWindow(today.minusDays(3), today, 14));
    }

    @Test
    void itemDeliveredOnLastWindowDayIsStillEligible() {
        assertTrue(ReturnPolicy.isWithinWindow(today.minusDays(14), today, 14));
    }

    @Test
    void itemDeliveredFortyFiveDaysAgoIsOutsideFourteenDayWindow() {
        assertFalse(ReturnPolicy.isWithinWindow(today.minusDays(45), today, 14));
    }

    @Test
    void sameItemBecomesEligibleWhenWindowIsSixtyDays() {
        assertTrue(ReturnPolicy.isWithinWindow(today.minusDays(45), today, 60));
    }

    @Test
    void missingDeliveryDateIsNeverEligible() {
        assertFalse(ReturnPolicy.isWithinWindow(null, today, 14));
    }

    @Test
    void windowEndIsDeliveryDatePlusWindowDays() {
        assertEquals(LocalDate.of(2026, 12, 20), ReturnPolicy.windowEnd(LocalDate.of(2026, 12, 6), 14));
    }
}
