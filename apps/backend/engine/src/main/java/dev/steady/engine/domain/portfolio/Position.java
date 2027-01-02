package dev.steady.engine.domain.portfolio;

import dev.steady.engine.domain.shared.Instrument;

final class Position {
    private final Instrument instrument;
    private long shares;

    static Position empty(Instrument instrument) {
        return new Position(instrument);
    }

    private Position(Instrument instrument) {
        this.instrument = instrument;
    }

    String symbol() {
        return instrument.symbol();
    }

    boolean isOpen() {
        return shares > 0;
    }

    long shares() {
        return shares;
    }

    void buy(long quantity) {
        if (quantity <= 0) {
            throw new IllegalStateException("매수 수량은 양수여야 합니다.");
        }
        shares = Math.addExact(shares, quantity);
    }

    void close() {
        shares = 0;
    }
}
