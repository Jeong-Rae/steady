package dev.steady.engine.domain.portfolio;

import dev.steady.engine.domain.shared.money.Money;
import java.time.LocalDate;

public record Fill(LocalDate date, Side side, Money<?> price, long quantity) {
    public enum Side {
        BUY,
        SELL
    }
}
