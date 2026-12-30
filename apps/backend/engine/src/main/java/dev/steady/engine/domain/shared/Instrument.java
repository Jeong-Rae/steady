package dev.steady.engine.domain.shared;

import dev.steady.engine.domain.shared.money.Currency;

public record Instrument(String symbol, String displayName, Currency currency) {}
