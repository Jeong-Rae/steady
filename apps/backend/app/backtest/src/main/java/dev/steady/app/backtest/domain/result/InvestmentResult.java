package dev.steady.app.backtest.domain.result;

import java.math.BigDecimal;
import java.util.List;

public record InvestmentResult(String symbol, String currency, BigDecimal finalEquity, double cumulativeReturn,
                             double maxDrawdown, List<EquityPoint> series, List<Fill> fills, ClosingRate closingRate) {
}
