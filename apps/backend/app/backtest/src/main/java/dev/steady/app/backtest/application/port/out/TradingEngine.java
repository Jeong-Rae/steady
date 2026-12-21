package dev.steady.app.backtest.application.port.out;

import dev.steady.app.backtest.domain.Backtest;
import dev.steady.app.backtest.domain.BacktestResult;

public interface TradingEngine {
    BacktestResult simulate(Backtest backtest);
}
