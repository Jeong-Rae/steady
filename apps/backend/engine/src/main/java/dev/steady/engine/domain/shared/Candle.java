package dev.steady.engine.domain.shared;

import java.math.BigDecimal;
import java.time.LocalDate;

public record Candle(LocalDate date, BigDecimal open, BigDecimal high, BigDecimal low, BigDecimal close, long volume,
                     long sharesPerOldShare) {
    public Candle {
        if (low.signum() <= 0 || low.compareTo(open.min(close)) > 0 || high.compareTo(open.max(close)) < 0
                || volume < 0 || sharesPerOldShare < 1) {
            throw new IllegalArgumentException("일봉 가격이나 수량이 잘못되었습니다. " + date);
        }
    }

    public Candle(LocalDate date, long open, long high, long low, long close, long volume) {
        this(date, open, high, low, close, volume, 1);
    }

    public Candle(LocalDate date, long open, long high, long low, long close, long volume, long sharesPerOldShare) {
        this(date, BigDecimal.valueOf(open), BigDecimal.valueOf(high), BigDecimal.valueOf(low),
                BigDecimal.valueOf(close), volume, sharesPerOldShare);
    }

    /** 분할 반영 수량을 당시 주문 가능한 정수 주 단위로 내림합니다. */
    public long tradableShares(long adjustedShares) {
        return adjustedShares - adjustedShares % sharesPerOldShare;
    }

    public long tradedShares() {
        return volume / sharesPerOldShare;
    }
}
