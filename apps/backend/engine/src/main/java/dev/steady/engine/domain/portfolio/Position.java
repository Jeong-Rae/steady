package dev.steady.engine.domain.portfolio;

import dev.steady.engine.domain.shared.Instrument;
import dev.steady.engine.domain.shared.Money;

final class Position {
    private final Instrument instrument;
    private long shares;

    Position(Instrument instrument) {
        this.instrument = instrument;
    }

    String symbol() {
        return instrument.symbol();
    }

    String currency() {
        return instrument.currency();
    }

    boolean isOpen() {
        return shares > 0;
    }

    long shares() {
        return shares;
    }

    void open(long quantity) {
        boolean canOpen = !isOpen() && quantity > 0;
        if (!canOpen) {
            throw new IllegalStateException("빈 포지션에 양수 수량만 매수할 수 있습니다.");
        }

        shares = quantity;
    }

    void close() {
        shares = 0;
    }

    Money valueAt(Money price) {
        return price.times(shares);
    }
}
