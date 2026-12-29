package dev.steady.app.backtest.domain.result;

import dev.steady.app.backtest.domain.shared.Candle;

public record EquityPoint(Candle candle, long equity) {
}
