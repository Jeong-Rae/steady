package dev.steady.service.application;

import dev.steady.contract.Backtest;
import dev.steady.contract.BacktestResult;
import dev.steady.contract.MovingAveragePeriods;
import dev.steady.service.application.port.in.RunBacktestUsecase;
import dev.steady.service.application.port.out.TradingEngine;
import org.springframework.stereotype.Service;

@Service
class RemoteBacktest implements RunBacktestUsecase {
    private final TradingEngine engine;

    RemoteBacktest(TradingEngine engine) {
        this.engine = engine;
    }

    @Override
    public BacktestResult buyAndHold(Backtest backtest) {
        return engine.buyAndHold(backtest);
    }

    @Override
    public BacktestResult smaCrossover(Backtest backtest, MovingAveragePeriods periods) {
        return engine.smaCrossover(backtest, periods);
    }
}
