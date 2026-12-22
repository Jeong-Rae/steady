package dev.steady.engine.application;

import dev.steady.engine.domain.Strategy;
import dev.steady.engine.application.port.out.CrossoverSignals;
import dev.steady.engine.domain.BuyAndHold;
import dev.steady.engine.domain.SmaCrossover;
import java.util.Map;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class StrategyConfiguration {
    @Bean
    TradingStrategies tradingStrategies(CrossoverSignals signals) {
        return new TradingStrategies(Map.of(
                Strategy.BUY_AND_HOLD, (selection, window) -> new BuyAndHold(),
                Strategy.SMA_CROSSOVER, smaCrossover(signals)));
    }

    private TradingStrategies.Factory smaCrossover(CrossoverSignals signals) {
        return (selection, window) -> {
            var periods = selection.movingAverages();
            window.requireWarmup(periods);

            var indicators = signals.atClose(window.historyThroughEnd(), periods);
            return new SmaCrossover(window.firstTradingDayIndex(), indicators);
        };
    }
}
