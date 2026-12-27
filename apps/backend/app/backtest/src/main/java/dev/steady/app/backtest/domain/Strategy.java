package dev.steady.app.backtest.domain;

import dev.steady.app.backtest.domain.InvalidBacktestException.Reason;

public enum Strategy {
    BUY_AND_HOLD,
    SMA_CROSSOVER {
        @Override
        void validate(Integer shortPeriod, Integer longPeriod) {
            boolean hasMissingPeriod = shortPeriod == null || longPeriod == null;
            if (hasMissingPeriod) {
                throw new InvalidBacktestException(Reason.MISSING_PERIODS);
            }

            if (shortPeriod <= 0 || longPeriod <= shortPeriod) {
                throw new InvalidBacktestException(Reason.INVALID_PERIODS);
            }
        }
    };

    void validate(Integer shortPeriod, Integer longPeriod) {
        boolean hasMovingAveragePeriods = shortPeriod != null || longPeriod != null;
        if (hasMovingAveragePeriods) {
            throw new InvalidBacktestException(Reason.UNEXPECTED_PERIODS);
        }
    }
}
