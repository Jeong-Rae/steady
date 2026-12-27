package dev.steady.app.backtest.application;

import dev.steady.app.backtest.domain.Backtest;
import dev.steady.app.backtest.domain.BacktestResult;
import dev.steady.app.backtest.application.port.in.RunBacktestUsecase;
import dev.steady.app.backtest.application.port.out.TradingEngine;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
class RemoteBacktest implements RunBacktestUsecase {
    private final TradingEngine engine;

    @Override
    public BacktestResult run(Backtest backtest) {
        return engine.simulate(backtest);
    }
}
