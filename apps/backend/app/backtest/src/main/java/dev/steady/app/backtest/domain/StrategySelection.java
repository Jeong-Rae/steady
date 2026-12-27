package dev.steady.app.backtest.domain;

import dev.steady.app.backtest.domain.InvalidBacktestException.Reason;

public record StrategySelection(Strategy strategy, Integer shortPeriod, Integer longPeriod) {
    public StrategySelection {
        if (strategy == null) {
            throw new InvalidBacktestException(Reason.MISSING_STRATEGY);
        }

        strategy.validate(shortPeriod, longPeriod);
    }
}
