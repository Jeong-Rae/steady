package dev.steady.service.application.port.out;

import dev.steady.contract.Backtest;
import dev.steady.contract.BacktestResult;
import dev.steady.contract.MovingAveragePeriods;

public interface TradingEngine {
    BacktestResult buyAndHold(Backtest backtest);

    BacktestResult smaCrossover(Backtest backtest, MovingAveragePeriods periods);
}
