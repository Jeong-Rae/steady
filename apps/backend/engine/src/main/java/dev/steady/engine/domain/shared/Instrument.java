package dev.steady.engine.domain.shared;

import dev.steady.engine.domain.shared.InvalidBacktestException.Reason;

public enum Instrument {
    SAMSUNG("005930", "KRW"),
    APPLE("AAPL", "USD"),
    SPY("SPY", "USD"),
    QQQ("QQQ", "USD");

    private final String symbol;
    private final String currency;

    Instrument(String symbol, String currency) {
        this.symbol = symbol;
        this.currency = currency;
    }

    public String symbol() {
        return symbol;
    }

    public String currency() {
        return currency;
    }

    public static Instrument forSymbol(String symbol) {
        for (var instrument : values()) {
            if (instrument.symbol.equals(symbol)) {
                return instrument;
            }
        }
        throw new InvalidBacktestException(Reason.UNSUPPORTED_SYMBOL);
    }
}
