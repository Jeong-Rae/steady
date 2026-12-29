package dev.steady.app.backtest.domain.shared;

import java.math.BigDecimal;
import java.time.LocalDate;

public record Candle(LocalDate date, BigDecimal open, BigDecimal high, BigDecimal low, BigDecimal close, long volume,
                     long sharesPerOldShare) {
    public Candle(LocalDate date, long open, long high, long low, long close, long volume) {
        this(date, open, high, low, close, volume, 1);
    }

    public Candle(LocalDate date, long open, long high, long low, long close, long volume, long sharesPerOldShare) {
        this(date, BigDecimal.valueOf(open), BigDecimal.valueOf(high), BigDecimal.valueOf(low),
                BigDecimal.valueOf(close), volume, sharesPerOldShare);
    }
}
