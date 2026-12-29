package dev.steady.engine.domain.strategy;

import dev.steady.engine.domain.shared.InvalidBacktestException.Reason;
import dev.steady.engine.domain.shared.InvalidBacktestException;

public enum Strategy {
    BUY_AND_HOLD,
    SMA_CROSSOVER {
        @Override
        void validate(Integer shortPeriod, Integer longPeriod) {
            boolean hasMissingPeriod = shortPeriod == null || longPeriod == null;
            if (hasMissingPeriod) {
                throw new InvalidBacktestException(Reason.MISSING_PERIODS);
            }

            MovingAveragePeriods.validate(shortPeriod, longPeriod);
        }
    };

    void validate(Integer shortPeriod, Integer longPeriod) {
        boolean hasMovingAveragePeriods = shortPeriod != null || longPeriod != null;
        if (hasMovingAveragePeriods) {
            throw new InvalidBacktestException(Reason.UNEXPECTED_PERIODS);
        }
    }
}
