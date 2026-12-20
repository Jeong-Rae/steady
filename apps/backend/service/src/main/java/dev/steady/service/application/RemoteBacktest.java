package dev.steady.service.application;

import dev.steady.contract.Backtest;
import dev.steady.contract.BacktestResult;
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
    public BacktestResult run(Backtest backtest) {
        return engine.simulate(backtest);
    }
}
