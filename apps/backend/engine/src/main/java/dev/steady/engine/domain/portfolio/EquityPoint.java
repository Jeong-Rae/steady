package dev.steady.engine.domain.portfolio;

import dev.steady.engine.domain.shared.Candle;

public record EquityPoint(Candle candle, long equity) {
    public boolean precedes(Candle nextDay) {
        return candle.date().isBefore(nextDay.date());
    }
}
