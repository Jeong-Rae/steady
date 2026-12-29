package dev.steady.engine.domain.portfolio;

import dev.steady.engine.domain.shared.Won;

final class Position {
    private final String symbol;
    private long shares;

    Position(String symbol) {
        this.symbol = symbol;
    }

    String symbol() {
        return symbol;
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

    Won valueAt(Won price) {
        return price.times(shares);
    }
}
