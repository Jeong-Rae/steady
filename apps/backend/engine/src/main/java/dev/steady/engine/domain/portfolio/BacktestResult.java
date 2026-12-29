package dev.steady.engine.domain.portfolio;

import java.math.BigDecimal;
import java.util.List;

public record BacktestResult(String symbol, String currency, BigDecimal finalEquity, double cumulativeReturn,
                             double maxDrawdown, List<EquityPoint> series, List<Fill> fills) {
}
