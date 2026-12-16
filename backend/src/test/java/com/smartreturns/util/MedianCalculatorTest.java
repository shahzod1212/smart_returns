package com.smartreturns.util;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.util.List;
import org.junit.jupiter.api.Test;

class MedianCalculatorTest {

    @Test
    void emptyListHasNoMedian() {
        assertNull(MedianCalculator.median(List.of()));
    }

    @Test
    void oddCountReturnsMiddleValue() {
        assertEquals(5.0, MedianCalculator.median(List.of(9.0, 1.0, 5.0)));
    }

    @Test
    void evenCountReturnsAverageOfMiddleValues() {
        assertEquals(4.0, MedianCalculator.median(List.of(8.0, 2.0, 6.0, 1.0)));
    }
}
