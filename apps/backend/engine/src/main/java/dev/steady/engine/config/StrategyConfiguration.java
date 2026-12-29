package dev.steady.engine.config;

import dev.steady.engine.application.port.out.CrossoverSignals;
import dev.steady.engine.application.simulation.TradingStrategies;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class StrategyConfiguration {
    @Bean
    TradingStrategies tradingStrategies(CrossoverSignals signals) {
        return new TradingStrategies(signals);
    }
}
