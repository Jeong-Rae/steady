package dev.steady.app.backtest.adapter.out.engine.dto;

import dev.steady.app.backtest.domain.backtest.Currency;
import dev.steady.app.backtest.domain.backtest.InvestmentConditions;
import dev.steady.app.backtest.domain.backtest.RecurringContribution;
import dev.steady.app.backtest.domain.strategy.Strategy;
import java.time.LocalDate;

public record SimulationRequest(String symbol, Strategy strategy, LocalDate start, LocalDate end,
                              long initialCash, Integer shortPeriod, Integer longPeriod,
                              RecurringContribution recurringContribution, Currency currency) {
    public static SimulationRequest from(InvestmentConditions conditions) {
        var selection = conditions.strategy();
        return new SimulationRequest(conditions.symbol(), selection.strategy(), conditions.start(), conditions.end(),
                conditions.initialCash(), selection.shortPeriod(), selection.longPeriod(), conditions.recurringContribution(),
                conditions.currency());
    }
}
