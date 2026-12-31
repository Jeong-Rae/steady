package dev.steady.app.backtest.domain.strategy;

import dev.steady.app.backtest.domain.shared.InvalidInvestmentConditionsException.Reason;
import dev.steady.app.backtest.domain.shared.InvalidInvestmentConditionsException;

public record StrategySelection(Strategy strategy, Integer shortPeriod, Integer longPeriod) {
    public StrategySelection {
        if (strategy == null) {
            throw new InvalidInvestmentConditionsException(Reason.MISSING_STRATEGY);
        }

        strategy.validate(shortPeriod, longPeriod);
    }
}
