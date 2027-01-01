package dev.steady.engine.domain.portfolio;

import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.shared.money.Money;

public record EquityPoint(Candle candle, Money equity, Money cash, long totalContributed, double maxDrawdown) {
    public boolean precedes(Candle nextDay) {
        return candle.date().isBefore(nextDay.date());
    }
}
