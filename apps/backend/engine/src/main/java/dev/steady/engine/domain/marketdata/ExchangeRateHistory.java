package dev.steady.engine.domain.marketdata;

import java.time.LocalDate;
import java.util.List;
import java.util.NavigableMap;
import java.util.TreeMap;

public final class ExchangeRateHistory {
    private final NavigableMap<LocalDate, ClosingRate> rates = new TreeMap<>();

    public static ExchangeRateHistory of(List<ClosingRate> rates) {
        return new ExchangeRateHistory(rates);
    }

    private ExchangeRateHistory(List<ClosingRate> records) {
        if (records.isEmpty()) throw new IllegalArgumentException("환율 기록이 없습니다.");
        for (var rate : records) {
            if (rates.putIfAbsent(rate.date(), rate) != null) {
                throw new IllegalArgumentException("환율 기준일이 중복되었습니다. " + rate.date());
            }
        }
    }

    public ClosingRate closeOnOrBefore(LocalDate date) {
        var entry = rates.floorEntry(date);
        if (entry == null || entry.getKey().isBefore(date.minusDays(14))) {
            throw new UnavailableTradingPeriodException(UnavailableTradingPeriodException.Reason.OUTSIDE_HISTORY);
        }
        return entry.getValue();
    }
}
