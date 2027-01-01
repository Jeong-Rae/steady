package dev.steady.app.backtest.adapter.out.engine.dto;

import dev.steady.app.backtest.domain.result.ClosingRate;
import dev.steady.app.backtest.domain.result.InvestmentResult;
import dev.steady.app.backtest.domain.result.EquityPoint;
import dev.steady.app.backtest.domain.result.Fill;
import java.math.BigDecimal;
import java.util.List;

public record SimulationResponse(String symbol, String currency, BigDecimal finalEquity, double cumulativeReturn,
                               double maxDrawdown, List<EquityPoint> series, List<Fill> fills, ClosingRate closingRate) {
    public InvestmentResult toResult() {
        return new InvestmentResult(symbol, currency, finalEquity, cumulativeReturn, maxDrawdown, series, fills, closingRate);
    }
}
