package dev.steady.app.backtest.domain.shared;

import java.time.LocalDate;

public record Candle(LocalDate date, long open, long high, long low, long close, long volume) {
    public Candle {
        boolean hasValidPrices = open > 0 && close > 0;
        if (!hasValidPrices) {
            throw new IllegalArgumentException("시가와 종가는 양수여야 합니다.");
        }
    }
}
