package dev.steady.app.backtest.application.execution;

import dev.steady.app.backtest.application.port.in.RunBacktestUsecase;
import dev.steady.app.backtest.application.port.out.TradingEngine;
import dev.steady.app.backtest.domain.backtest.Backtest;
import dev.steady.app.backtest.domain.backtest.TradingDates;
import dev.steady.app.backtest.domain.result.BacktestResult;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
class RemoteBacktest implements RunBacktestUsecase {
    private final TradingEngine engine;

    @Override
    public Map<String, TradingDates> tradingDates() {
        return engine.tradingDates();
    }

    @Override
    public BacktestResult run(Backtest backtest) {
        return engine.simulate(backtest);
    }
}
