package dev.steady.contract;

import java.time.LocalDate;
import java.util.List;

public record Result(String symbol, String currency, long finalEquity, double cumulativeReturn,
                     double maxDrawdown, List<Point> series, List<Fill> fills) {
    public record Candle(LocalDate date, long open, long high, long low, long close, long volume) {}
    public record Point(Candle candle, long equity) {}
    public record Fill(LocalDate date, Side side, long price, long quantity) {}
    public enum Side { BUY, SELL }
}
