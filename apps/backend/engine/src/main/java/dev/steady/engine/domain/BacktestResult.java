package dev.steady.engine.domain;

import java.util.List;

public record BacktestResult(String symbol, String currency, long finalEquity, double cumulativeReturn,
                             double maxDrawdown, List<EquityPoint> series, List<Fill> fills) {
}
