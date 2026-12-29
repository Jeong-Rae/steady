package dev.steady.app.backtest.application.port.out;

import dev.steady.app.backtest.domain.backtest.Backtest;
import dev.steady.app.backtest.domain.result.BacktestResult;

public interface TradingEngine {
    BacktestResult simulate(Backtest backtest);
}
