package dev.steady.engine.adapter.in.web.dto;

import dev.steady.engine.domain.portfolio.BacktestResult;
import dev.steady.engine.domain.portfolio.EquityPoint;
import dev.steady.engine.domain.portfolio.Fill;
import java.math.BigDecimal;
import java.util.List;

public record BacktestResponse(String symbol, String currency, BigDecimal finalEquity, double cumulativeReturn,
                               double maxDrawdown, List<EquityPoint> series, List<Fill> fills) {
    public static BacktestResponse from(BacktestResult result) {
        return new BacktestResponse(result.symbol(), result.currency(), result.finalEquity(), result.cumulativeReturn(),
                result.maxDrawdown(), result.series(), result.fills());
    }
}
