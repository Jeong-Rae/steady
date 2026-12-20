package dev.steady.service.application;

import dev.steady.contract.Backtest;
import dev.steady.contract.Result;
import dev.steady.service.application.port.in.RunBacktest;
import dev.steady.service.application.port.out.TradingEngine;
import org.springframework.stereotype.Service;

@Service
class BacktestService implements RunBacktest {
    private final TradingEngine engine;

    BacktestService(TradingEngine engine) {
        this.engine = engine;
    }

    @Override
    public Result run(Backtest request) {
        return engine.run(request);
    }
}
