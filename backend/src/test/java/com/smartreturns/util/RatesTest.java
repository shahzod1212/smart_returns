package com.smartreturns.util;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class RatesTest {

    @Test
    void percentRoundsToOneDecimal() {
        assertEquals(33.3, Rates.percent(1, 3));
    }

    @Test
    void zeroTotalGivesZeroPercent() {
        assertEquals(0.0, Rates.percent(5, 0));
    }

    @Test
    void fullShareIsOneHundredPercent() {
        assertEquals(100.0, Rates.percent(8, 8));
    }
}
