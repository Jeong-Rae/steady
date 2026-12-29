package dev.steady.engine.application.simulation;

import dev.steady.engine.application.port.out.CrossoverSignals;
import dev.steady.engine.domain.BuyAndHold;
import dev.steady.engine.domain.SmaCrossover;
import dev.steady.engine.domain.Strategy;
import dev.steady.engine.domain.StrategySelection;
import dev.steady.engine.domain.TradingWindow;
import java.util.Map;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class StrategyConfiguration {
    @Bean
    TradingStrategies tradingStrategies(CrossoverSignals signals) {
        return new TradingStrategies(Map.of(
                Strategy.BUY_AND_HOLD, (_, _) -> new BuyAndHold(),
                Strategy.SMA_CROSSOVER, (selection, window) -> prepareCrossover(selection, window, signals)));
    }

    private static SmaCrossover prepareCrossover(StrategySelection selection, TradingWindow window,
                                                 CrossoverSignals signals) {
        var periods = selection.movingAverages();
        window.requireWarmup(periods);

        var closingSignals = signals.atClose(window.historyThroughEnd(), periods);
        return new SmaCrossover(window.firstTradingDayIndex(), closingSignals);
    }
}
