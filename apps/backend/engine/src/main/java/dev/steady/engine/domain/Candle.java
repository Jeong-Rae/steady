package dev.steady.engine.domain;

import java.time.LocalDate;

public record Candle(LocalDate date, long open, long high, long low, long close, long volume) {
}
