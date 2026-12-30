package dev.steady.app.backtest.application.port.out;

import dev.steady.app.backtest.domain.backtest.Backtest;
import dev.steady.app.backtest.domain.backtest.TradingDates;
import dev.steady.app.backtest.domain.result.BacktestResult;
import java.util.Map;

public interface TradingEngine {
    BacktestResult simulate(Backtest backtest);

    Map<String, TradingDates> tradingDates();
}
