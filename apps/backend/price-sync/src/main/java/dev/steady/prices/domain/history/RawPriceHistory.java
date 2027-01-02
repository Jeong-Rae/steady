package dev.steady.prices.domain.history;

import dev.steady.prices.domain.price.DailyPrice;
import java.time.LocalDate;
import java.util.List;
import java.util.NavigableMap;
import java.util.TreeMap;

public final class RawPriceHistory {
    private final NavigableMap<LocalDate, DailyPrice> prices = new TreeMap<>();

    public static RawPriceHistory restore(List<DailyPrice> prices) {
        return new RawPriceHistory(prices);
    }

    private RawPriceHistory(List<DailyPrice> stored) {
        for (var price : stored) prices.put(price.date(), price);
    }

    public boolean isEmpty() {
        return prices.isEmpty();
    }

    public LocalDate firstDate() {
        return prices.firstKey();
    }

    public LocalDate lastDate() {
        return prices.lastKey();
    }

    public LocalDate refreshFrom() {
        return lastDate().minusDays(14);
    }

    public void replaceRecent(LocalDate end, List<DailyPrice> recent) {
        if (recent.isEmpty()) throw new IllegalArgumentException("갱신할 일봉이 없습니다.");
        prices.subMap(refreshFrom(), true, end, true).clear();
        for (var price : recent) prices.put(price.date(), price);
        prices.headMap(end.minusYears(10)).clear();
    }

    public List<DailyPrice> dailyPrices() {
        return List.copyOf(prices.values());
    }
}
