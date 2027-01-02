package dev.steady.engine.domain.shared;

import dev.steady.engine.domain.shared.money.Currency;

public final class Instrument {
    private final String symbol;
    private final String displayName;
    private final Currency currency;

    public static Instrument listed(String symbol, String displayName, Currency currency) {
        return new Instrument(symbol, displayName, currency);
    }

    private Instrument(String symbol, String displayName, Currency currency) {
        this.symbol = symbol;
        this.displayName = displayName;
        this.currency = currency;
    }

    public String symbol() { return symbol; }
    public String displayName() { return displayName; }
    public Currency currency() { return currency; }

    @Override
    public boolean equals(Object other) {
        return other instanceof Instrument instrument && symbol.equals(instrument.symbol);
    }

    @Override
    public int hashCode() {
        return symbol.hashCode();
    }
}
