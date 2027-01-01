package dev.steady.app.backtest.adapter.in.web.controller;

import dev.steady.app.backtest.domain.result.BacktestResult;
import dev.steady.app.backtest.domain.result.EquityPoint;
import dev.steady.app.backtest.domain.result.Fill;
import dev.steady.app.backtest.domain.shared.Candle;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

final class BacktestFixtures {
    static BacktestResult twoTradingDays() {
        var date = LocalDate.of(2024, 4, 22);
        var first = new EquityPoint(new Candle(date, 100, 100, 90, 90, 1), BigDecimal.valueOf(90), BigDecimal.ZERO, 100, 0.1);
        var second = new EquityPoint(new Candle(date.plusDays(1), 90, 110, 90, 110, 1), BigDecimal.valueOf(110), BigDecimal.ZERO, 100, 0.1);
        var buy = new Fill(date, Fill.Side.BUY, BigDecimal.valueOf(100), 1);
        return new BacktestResult("005930", "KRW", BigDecimal.valueOf(110), 0.1, 0.1, List.of(first, second), List.of(buy));
    }
}
