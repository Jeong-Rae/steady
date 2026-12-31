package dev.steady.app.backtest.domain.strategy;

import dev.steady.app.backtest.domain.shared.InvalidInvestmentConditionsException.Reason;
import dev.steady.app.backtest.domain.shared.InvalidInvestmentConditionsException;

public enum Strategy {
    BUY_AND_HOLD,
    SMA_CROSSOVER {
        @Override
        void validate(Integer shortPeriod, Integer longPeriod) {
            boolean hasMissingPeriod = shortPeriod == null || longPeriod == null;
            if (hasMissingPeriod) {
                throw new InvalidInvestmentConditionsException(Reason.MISSING_PERIODS);
            }

            if (shortPeriod <= 0 || longPeriod <= shortPeriod) {
                throw new InvalidInvestmentConditionsException(Reason.INVALID_PERIODS);
            }
        }
    };

    void validate(Integer shortPeriod, Integer longPeriod) {
        boolean hasMovingAveragePeriods = shortPeriod != null || longPeriod != null;
        if (hasMovingAveragePeriods) {
            throw new InvalidInvestmentConditionsException(Reason.UNEXPECTED_PERIODS);
        }
    }
}
