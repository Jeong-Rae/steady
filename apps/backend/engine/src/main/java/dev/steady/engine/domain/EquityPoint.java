package dev.steady.engine.domain;

public record EquityPoint(Candle candle, long equity) {
    public boolean precedes(Candle nextDay) {
        return candle.date().isBefore(nextDay.date());
    }
}
