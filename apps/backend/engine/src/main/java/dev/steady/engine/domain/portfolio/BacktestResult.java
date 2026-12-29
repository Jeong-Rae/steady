package dev.steady.engine.domain.portfolio;

import dev.steady.engine.domain.shared.money.Money;
import java.util.List;

public record BacktestResult(String symbol, Money<?> finalEquity, double cumulativeReturn,
                             double maxDrawdown, List<EquityPoint> series, List<Fill> fills) {
}
