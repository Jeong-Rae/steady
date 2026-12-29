package dev.steady.app.backtest.adapter.in.web;

import dev.steady.app.backtest.domain.BacktestResult;
import dev.steady.app.backtest.domain.Candle;
import dev.steady.app.backtest.domain.EquityPoint;
import dev.steady.app.backtest.domain.Fill;
import java.time.LocalDate;
import java.util.List;

final class BacktestFixtures {
    static BacktestResult twoTradingDays() {
        var date = LocalDate.of(2024, 4, 22);
        var first = new EquityPoint(new Candle(date, 100, 100, 90, 90, 1), 90);
        var second = new EquityPoint(new Candle(date.plusDays(1), 90, 110, 90, 110, 1), 110);
        var buy = new Fill(date, Fill.Side.BUY, 100, 1);
        return new BacktestResult("005930", "KRW", 110, 0.1, 0.1, List.of(first, second), List.of(buy));
    }
}
