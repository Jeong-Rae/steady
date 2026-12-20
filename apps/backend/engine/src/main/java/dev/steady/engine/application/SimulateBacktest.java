package dev.steady.engine.application;

import dev.steady.contract.Backtest;
import dev.steady.contract.BacktestResult;
import dev.steady.contract.MovingAveragePeriods;
import dev.steady.engine.application.port.in.RunBacktestUsecase;
import dev.steady.engine.application.port.out.CrossoverSignals;
import dev.steady.engine.application.port.out.DailyPrices;
import dev.steady.engine.domain.Portfolio;
import org.springframework.stereotype.Service;

@Service
class SimulateBacktest implements RunBacktestUsecase {
    private final DailyPrices prices;
    private final CrossoverSignals crossovers;

    SimulateBacktest(DailyPrices prices, CrossoverSignals crossovers) {
        this.prices = prices;
        this.crossovers = crossovers;
    }

    @Override
    public BacktestResult buyAndHold(Backtest backtest) {
        var window = prices.load().windowFor(backtest);
        var portfolio = new Portfolio(backtest.initialCash());
        var days = window.tradingDays();

        portfolio.buy(days.getFirst());
        days.forEach(portfolio::markClose);

        return result(backtest, portfolio);
    }

    @Override
    public BacktestResult smaCrossover(Backtest backtest, MovingAveragePeriods periods) {
        var window = prices.load().windowFor(backtest);
        window.requireWarmup(periods);

        var signals = crossovers.atOpen(window, periods);
        var days = window.tradingDays();
        var portfolio = new Portfolio(backtest.initialCash());

        for (int index = 0; index < days.size(); index++) {
            var day = days.get(index);
            portfolio.tradeAtOpen(signals.get(index), day);
            portfolio.markClose(day);
        }

        return result(backtest, portfolio);
    }

    private BacktestResult result(Backtest backtest, Portfolio portfolio) {
        return new BacktestResult(backtest.symbol(), "KRW", portfolio.finalEquity(), portfolio.cumulativeReturn(),
                portfolio.maxDrawdown(), portfolio.series(), portfolio.fills());
    }
}
