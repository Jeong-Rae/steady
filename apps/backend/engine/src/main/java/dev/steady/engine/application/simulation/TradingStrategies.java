package dev.steady.engine.application.simulation;

import dev.steady.engine.domain.Strategy;
import dev.steady.engine.domain.StrategySelection;
import dev.steady.engine.domain.TradingStrategy;
import dev.steady.engine.domain.TradingWindow;
import java.util.EnumSet;
import java.util.Map;

final class TradingStrategies {
    private final Map<Strategy, Factory> factories;

    TradingStrategies(Map<Strategy, Factory> factories) {
        boolean hasEveryStrategy = factories.keySet().equals(EnumSet.allOf(Strategy.class));
        if (!hasEveryStrategy) {
            throw new IllegalStateException("모든 투자 전략의 생성 방법을 등록해야 합니다.");
        }

        this.factories = Map.copyOf(factories);
    }

    TradingStrategy prepare(StrategySelection selection, TradingWindow window) {
        var factory = factories.get(selection.strategy());
        return factory.create(selection, window);
    }

    @FunctionalInterface
    interface Factory {
        TradingStrategy create(StrategySelection selection, TradingWindow window);
    }
}
