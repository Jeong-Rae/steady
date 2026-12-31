package dev.steady.app.backtest.domain.result;

import dev.steady.app.backtest.domain.shared.Candle;
import java.math.BigDecimal;

public record EquityPoint(Candle candle, BigDecimal equity, BigDecimal cash, long totalContributed, double maxDrawdown) {
}
