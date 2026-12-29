package dev.steady.engine.application.simulation;

import dev.steady.engine.application.port.in.RunSimulationUsecase;
import dev.steady.engine.application.port.out.DailyPrices;
import dev.steady.engine.domain.backtest.Backtest;
import dev.steady.engine.domain.portfolio.BacktestResult;
import dev.steady.engine.domain.portfolio.Portfolio;
import dev.steady.engine.domain.shared.Money;
import org.springframework.stereotype.Service;

@Service
class SimulateBacktest implements RunSimulationUsecase {
    private final DailyPrices prices;
    private final TradingStrategies strategies;

    SimulateBacktest(DailyPrices prices, TradingStrategies strategies) {
        this.prices = prices;
        this.strategies = strategies;
    }

    @Override
    public BacktestResult run(Backtest backtest) {
        var history = prices.load(backtest.instrument());
        var window = history.windowFor(backtest);
        var strategy = strategies.prepare(backtest.strategy(), window);
        var portfolio = new Portfolio(backtest.instrument(), new Money(backtest.initialCash()));

        window.replay(strategy, portfolio);

        return portfolio.result();
    }
}
