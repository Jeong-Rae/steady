package dev.steady.engine.adapter.in.web.controller;

import dev.steady.engine.domain.marketdata.ClosingRate;
import dev.steady.engine.domain.portfolio.InvestmentResult;
import dev.steady.engine.domain.portfolio.EquityPoint;
import dev.steady.engine.domain.portfolio.Fill;
import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.shared.money.Dollar;
import dev.steady.engine.domain.shared.money.Won;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

final class BacktestFixtures {
    static InvestmentResult twoTradingDays() {
        var date = LocalDate.of(2024, 4, 22);
        var first = new EquityPoint(new Candle(date, 100, 100, 90, 90, 1), new Won(90), new Won(0), 100, 0.1);
        var second = new EquityPoint(new Candle(date.plusDays(1), 90, 110, 90, 110, 1), new Won(110), new Won(0), 100, 0.1);
        var buy = new Fill(date, Fill.Side.BUY, new Won(100), 1);
        return new InvestmentResult("005930", new Won(110), 0.1, 0.1, List.of(first, second), List.of(buy),
                new ClosingRate(date, BigDecimal.valueOf(1375)));
    }

    static InvestmentResult fractionalPrice() {
        var date = LocalDate.of(2024, 4, 22);
        var open = new BigDecimal("29.50415");
        var close = new BigDecimal("29.50416");
        var candle = new Candle(date, open, close, open, close, 100, 1);
        var buy = new Fill(date, Fill.Side.BUY, new Dollar(open), 1);
        var equity = new Dollar(new BigDecimal("30.00001"));
        return new InvestmentResult("AAPL", equity, 0.00001 / 30, 0,
                List.of(new EquityPoint(candle, equity, new Dollar(new BigDecimal("0.49585")), 30, 0)), List.of(buy),
                new ClosingRate(date, BigDecimal.valueOf(1375)));
    }
}
