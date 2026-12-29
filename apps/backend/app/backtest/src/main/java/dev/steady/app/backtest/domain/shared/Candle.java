package dev.steady.app.backtest.domain.shared;

import java.time.LocalDate;

public record Candle(LocalDate date, long open, long high, long low, long close, long volume,
                     long sharesPerOldShare) {
    public Candle(LocalDate date, long open, long high, long low, long close, long volume) {
        this(date, open, high, low, close, volume, 1);
    }
}
