package dev.steady.engine.domain.shared;

import dev.steady.engine.domain.shared.InvalidBacktestException.Reason;
import dev.steady.engine.domain.shared.money.Currency;

public enum Instrument {
    SAMSUNG("005930", Currency.KRW),
    APPLE("AAPL", Currency.USD),
    SPY("SPY", Currency.USD),
    QQQ("QQQ", Currency.USD);

    private final String symbol;
    private final Currency currency;

    Instrument(String symbol, Currency currency) {
        this.symbol = symbol;
        this.currency = currency;
    }

    public String symbol() {
        return symbol;
    }

    public Currency currency() {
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
