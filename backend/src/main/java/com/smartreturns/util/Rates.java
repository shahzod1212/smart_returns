package com.smartreturns.util;

public final class Rates {

    private Rates() {
    }

    public static double percent(long part, long total) {
        if (total <= 0) {
            return 0.0;
        }
        return round1(part * 100.0 / total);
    }

    public static double round1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
