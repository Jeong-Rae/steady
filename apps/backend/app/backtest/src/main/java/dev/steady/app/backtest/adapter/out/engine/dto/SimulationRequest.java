package dev.steady.app.backtest.adapter.out.engine.dto;

import dev.steady.app.backtest.domain.backtest.Backtest;
import dev.steady.app.backtest.domain.backtest.RecurringContribution;
import dev.steady.app.backtest.domain.strategy.Strategy;
import java.time.LocalDate;

public record SimulationRequest(String symbol, Strategy strategy, LocalDate start, LocalDate end,
                              long initialCash, Integer shortPeriod, Integer longPeriod,
                              RecurringContribution recurringContribution) {
    public static SimulationRequest from(Backtest backtest) {
        var selection = backtest.strategy();
        return new SimulationRequest(backtest.symbol(), selection.strategy(), backtest.start(), backtest.end(),
                backtest.initialCash(), selection.shortPeriod(), selection.longPeriod(), backtest.recurringContribution());
    }
}
