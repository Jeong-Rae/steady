package dev.steady.prices.domain.history;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;
import java.util.Map;
import java.util.NavigableMap;
import java.util.TreeMap;

public final class ExchangeRateHistory {
    private final NavigableMap<LocalDate, BigDecimal> rates;

    public static ExchangeRateHistory restore(Map<LocalDate, BigDecimal> rates) {
        return new ExchangeRateHistory(rates);
    }

    private ExchangeRateHistory(Map<LocalDate, BigDecimal> stored) {
        rates = new TreeMap<>(stored);
    }

    public LocalDate prepareRefresh(LocalDate firstTradingDay) {
        var first = firstTradingDay.minusDays(14);
        rates.headMap(first).clear();
        return rates.isEmpty() ? first : rates.lastKey().minusDays(14);
    }

    public void merge(Map<LocalDate, BigDecimal> recent) {
        rates.putAll(recent);
    }

    public boolean isEmpty() {
        return rates.isEmpty();
    }

    public Map<LocalDate, BigDecimal> closingRates() {
        return Collections.unmodifiableNavigableMap(rates);
    }
}
