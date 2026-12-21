package dev.steady.service.application.port.out;

import dev.steady.contract.Backtest;
import dev.steady.contract.BacktestResult;

public interface TradingEngine {
    BacktestResult simulate(Backtest backtest);
}
