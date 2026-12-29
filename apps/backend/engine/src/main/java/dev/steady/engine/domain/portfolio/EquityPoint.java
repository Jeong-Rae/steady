package dev.steady.engine.domain.portfolio;

import dev.steady.engine.domain.shared.Candle;
import java.math.BigDecimal;

public record EquityPoint(Candle candle, BigDecimal equity) {
    public boolean precedes(Candle nextDay) {
        return candle.date().isBefore(nextDay.date());
    }
}
