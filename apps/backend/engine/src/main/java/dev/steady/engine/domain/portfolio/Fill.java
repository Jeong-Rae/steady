package dev.steady.engine.domain.portfolio;

import java.time.LocalDate;

public record Fill(LocalDate date, Side side, long price, long quantity) {
    public enum Side {
        BUY,
        SELL
    }
}
