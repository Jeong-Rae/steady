package dev.steady.prices.domain.history;

import dev.steady.prices.domain.price.DailyPrice;
import java.time.LocalDate;
import java.util.List;
import java.util.SortedMap;
import java.util.TreeMap;

public final class DailyPriceHistory {
    private final LocalDate start;
    private final LocalDate end;
    private final SortedMap<LocalDate, DailyPrice> collected = new TreeMap<>();

    public static DailyPriceHistory collectBetween(LocalDate start, LocalDate end) {
        return new DailyPriceHistory(start, end);
    }

    private DailyPriceHistory(LocalDate start, LocalDate end) {
        this.start = start;
        this.end = end;
    }

    public void add(DailyPrice price) {
        var date = price.date();
        if (date.isBefore(start) || date.isAfter(end)) {
            throw new IllegalArgumentException("조회 범위를 벗어난 거래일입니다. " + date);
        }
        if (collected.putIfAbsent(date, price) != null) {
            throw new IllegalArgumentException("중복된 거래일입니다. " + date);
        }
    }

    public List<DailyPrice> mergeWith(List<DailyPrice> existing) {
        if (collected.isEmpty()) {
            throw new IllegalStateException("조회한 일봉이 없습니다.");
        }

        var merged = new TreeMap<>(collected);
        for (var price : existing) {
            var date = price.date();
            if (date.isBefore(start)) {
                merged.put(date, price);
            } else if (!collected.containsKey(date)) {
                throw new IllegalStateException("기존 거래일이 누락되었습니다. " + date);
            }
        }
        return List.copyOf(merged.values());
    }
}
