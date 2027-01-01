package dev.steady.app.backtest.domain.backtest;

import dev.steady.app.backtest.domain.shared.InvalidBacktestException;

public record RecurringContribution(long amount, Frequency frequency) {
    public enum Frequency { DAILY, WEEKLY, MONTHLY }

    public RecurringContribution {
        if (amount < 1 || amount > 100_000_000 || frequency == null) {
            throw new InvalidBacktestException(InvalidBacktestException.Reason.INVALID_CONTRIBUTION);
        }
    }
}
