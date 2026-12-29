package dev.steady.engine.domain.strategy;

import dev.steady.engine.domain.shared.InvalidBacktestException.Reason;
import dev.steady.engine.domain.shared.InvalidBacktestException;

public record MovingAveragePeriods(int shortPeriod, int longPeriod) {
    public MovingAveragePeriods {
        validate(shortPeriod, longPeriod);
    }

    static void validate(int shortPeriod, int longPeriod) {
        boolean isShortPeriodPositive = shortPeriod > 0;
        boolean isLongerPeriod = longPeriod > shortPeriod;
        boolean isValid = isShortPeriodPositive && isLongerPeriod;

        if (!isValid) {
            throw new InvalidBacktestException(Reason.INVALID_PERIODS);
        }
    }
}
