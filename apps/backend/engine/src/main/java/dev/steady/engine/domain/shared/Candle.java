package dev.steady.engine.domain.shared;

import java.time.LocalDate;

public record Candle(LocalDate date, long open, long high, long low, long close, long volume,
                     long sharesPerOldShare) {
    public Candle(LocalDate date, long open, long high, long low, long close, long volume) {
        this(date, open, high, low, close, volume, 1);
    }

    /** 분할 반영 수량을 당시 주문 가능한 정수 주 단위로 내림합니다. */
    public long tradableShares(long adjustedShares) {
        return adjustedShares - adjustedShares % sharesPerOldShare;
    }

    public long tradedShares() {
        return volume / sharesPerOldShare;
    }
}
