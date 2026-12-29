package dev.steady.app.backtest.domain.strategy;

import dev.steady.app.backtest.domain.shared.InvalidBacktestException.Reason;
import dev.steady.app.backtest.domain.shared.InvalidBacktestException;

public record StrategySelection(Strategy strategy, Integer shortPeriod, Integer longPeriod) {
    public StrategySelection {
        if (strategy == null) {
            throw new InvalidBacktestException(Reason.MISSING_STRATEGY);
        }

        strategy.validate(shortPeriod, longPeriod);
    }
}
