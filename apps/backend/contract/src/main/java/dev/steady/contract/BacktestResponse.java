package dev.steady.contract;

import java.util.List;

public record BacktestResponse(String symbol, String currency, long finalEquity, double cumulativeReturn,
                               double maxDrawdown, List<EquityPoint> series, List<Fill> fills) {
    public static BacktestResponse from(BacktestResult result) {
        return new BacktestResponse(result.symbol(), result.currency(), result.finalEquity(), result.cumulativeReturn(),
                result.maxDrawdown(), result.series(), result.fills());
    }

    public BacktestResult toResult() {
        return new BacktestResult(symbol, currency, finalEquity, cumulativeReturn, maxDrawdown, series, fills);
    }
}
