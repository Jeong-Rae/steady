package dev.steady.engine.domain.portfolio;

import java.math.BigDecimal;
import java.time.LocalDate;

public record Fill(LocalDate date, Side side, BigDecimal price, long quantity) {
    public enum Side {
        BUY,
        SELL
    }
}
