package dev.steady.app.backtest.domain;

public record StrategySelection(Strategy strategy, Integer shortPeriod, Integer longPeriod) {
    public StrategySelection {
        if (strategy == null) {
            throw new InvalidBacktestException("투자 전략을 선택하세요.");
        }

        strategy.validate(shortPeriod, longPeriod);
    }
}
