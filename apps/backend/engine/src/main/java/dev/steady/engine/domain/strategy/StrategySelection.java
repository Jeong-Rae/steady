package dev.steady.engine.domain.strategy;

import dev.steady.engine.domain.shared.InvalidInvestmentConditionsException.Reason;
import dev.steady.engine.domain.shared.InvalidInvestmentConditionsException;

public record StrategySelection(Strategy strategy, Integer shortPeriod, Integer longPeriod) {
    public StrategySelection {
        if (strategy == null) {
            throw new InvalidInvestmentConditionsException(Reason.MISSING_STRATEGY);
        }

        strategy.validate(shortPeriod, longPeriod);
    }

    public static StrategySelection buyAndHold() {
        return new StrategySelection(Strategy.BUY_AND_HOLD, null, null);
    }

    public static StrategySelection smaCrossover(int shortPeriod, int longPeriod) {
        return new StrategySelection(Strategy.SMA_CROSSOVER, shortPeriod, longPeriod);
    }

    public MovingAveragePeriods movingAverages() {
        if (strategy != Strategy.SMA_CROSSOVER) {
            throw new IllegalStateException("이동평균 교차 전략에서만 기간을 조회할 수 있습니다.");
        }

        return new MovingAveragePeriods(shortPeriod, longPeriod);
    }
}
