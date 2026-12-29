package dev.steady.engine.application.simulation;

import dev.steady.engine.application.port.out.CrossoverSignals;
import dev.steady.engine.domain.marketdata.TradingWindow;
import dev.steady.engine.domain.strategy.BuyAndHold;
import dev.steady.engine.domain.strategy.SmaCrossover;
import dev.steady.engine.domain.strategy.StrategySelection;
import dev.steady.engine.domain.strategy.TradingStrategy;

public final class TradingStrategies {
    private final CrossoverSignals signals;

    public TradingStrategies(CrossoverSignals signals) {
        this.signals = signals;
    }

    TradingStrategy prepare(StrategySelection selection, TradingWindow window) {
        return switch (selection.strategy()) {
            case BUY_AND_HOLD -> new BuyAndHold();
            case SMA_CROSSOVER -> prepareCrossover(selection, window);
        };
    }

    private SmaCrossover prepareCrossover(StrategySelection selection, TradingWindow window) {
        var periods = selection.movingAverages();
        window.requireWarmup(periods);

        var closingSignals = signals.atClose(window.historyThroughEnd(), periods);
        return new SmaCrossover(window.firstTradingDayIndex(), closingSignals);
    }
}
