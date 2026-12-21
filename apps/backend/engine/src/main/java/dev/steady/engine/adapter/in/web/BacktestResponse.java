package dev.steady.engine.adapter.in.web;

import dev.steady.engine.domain.BacktestResult;
import dev.steady.engine.domain.EquityPoint;
import dev.steady.engine.domain.Fill;

import java.util.List;

record BacktestResponse(String symbol, String currency, long finalEquity, double cumulativeReturn,
                               double maxDrawdown, List<EquityPoint> series, List<Fill> fills) {
    public static BacktestResponse from(BacktestResult result) {
        return new BacktestResponse(result.symbol(), result.currency(), result.finalEquity(), result.cumulativeReturn(),
                result.maxDrawdown(), result.series(), result.fills());
    }
}
