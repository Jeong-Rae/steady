package dev.steady.engine.application.simulation;

import dev.steady.engine.application.port.in.RunSimulation;
import dev.steady.engine.application.port.out.DailyPrices;
import dev.steady.engine.domain.Backtest;
import dev.steady.engine.domain.BacktestResult;
import dev.steady.engine.domain.Portfolio;
import dev.steady.engine.domain.Won;
import org.springframework.stereotype.Service;

@Service
class SimulateBacktest implements RunSimulation {
    private final DailyPrices prices;
    private final TradingStrategies strategies;

    SimulateBacktest(DailyPrices prices, TradingStrategies strategies) {
        this.prices = prices;
        this.strategies = strategies;
    }

    @Override
    public BacktestResult run(Backtest backtest) {
        var history = prices.load();
        var window = history.windowFor(backtest);
        var strategy = strategies.prepare(backtest.strategy(), window);
        var portfolio = new Portfolio(backtest.symbol(), new Won(backtest.initialCash()));

        window.replay(strategy, portfolio);

        return portfolio.result();
    }
}
