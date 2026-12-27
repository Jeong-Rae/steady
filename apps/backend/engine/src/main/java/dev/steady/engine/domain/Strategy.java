package dev.steady.engine.domain;

import dev.steady.engine.domain.InvalidBacktestException.Reason;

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
