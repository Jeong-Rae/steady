package dev.steady.app.backtest.domain.result;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ClosingRate(LocalDate date, BigDecimal wonPerDollar) {
    public ClosingRate {
        if (date == null || wonPerDollar == null || wonPerDollar.signum() <= 0) {
            throw new IllegalArgumentException("환율 기준일과 양수인 종가가 필요합니다.");
        }
    }
}
