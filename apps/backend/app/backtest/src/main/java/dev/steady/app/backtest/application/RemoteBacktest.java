package dev.steady.app.backtest.application;

import dev.steady.app.backtest.domain.Backtest;
import dev.steady.app.backtest.domain.BacktestResult;
import dev.steady.app.backtest.application.port.in.RunBacktestUsecase;
import dev.steady.app.backtest.application.port.out.TradingEngine;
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
