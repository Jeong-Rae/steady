package dev.steady.engine.domain.shared;

import dev.steady.engine.domain.shared.InvalidBacktestException.Reason;
import dev.steady.engine.domain.shared.money.Currency;

public enum Instrument {
    SAMSUNG("005930", "삼성전자", Currency.KRW),
    APPLE("AAPL", "Apple", Currency.USD),
    QQQ("QQQ", "QQQ", Currency.USD),
    SPY("SPY", "SPY", Currency.USD);

    private final String symbol;
    private final String displayName;
    private final Currency currency;

    Instrument(String symbol, String displayName, Currency currency) {
        this.symbol = symbol;
        this.displayName = displayName;
        this.currency = currency;
    }

    public String symbol() {
        return symbol;
    }

    public String displayName() {
        return displayName;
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
