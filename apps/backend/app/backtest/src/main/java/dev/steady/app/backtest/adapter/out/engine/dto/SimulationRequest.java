package dev.steady.app.backtest.adapter.out.engine.dto;

import dev.steady.app.backtest.domain.backtest.Currency;
import dev.steady.app.backtest.domain.backtest.InvestmentConditions;
import dev.steady.app.backtest.domain.backtest.RecurringContribution;
import dev.steady.app.backtest.domain.strategy.Strategy;
import java.math.BigDecimal;
import java.time.LocalDate;

public record SimulationRequest(String symbol, Strategy strategy, LocalDate start, LocalDate end,
                              long initialCash, Integer shortPeriod, Integer longPeriod,
                              RecurringContribution recurringContribution, PriceConversion conversion) {
    public record PriceConversion(Currency currency, BigDecimal wonPerDollar) {}

    public static SimulationRequest from(InvestmentConditions conditions, BigDecimal rate) {
        var selection = conditions.strategy();
        return new SimulationRequest(conditions.symbol(), selection.strategy(), conditions.start(), conditions.end(),
                conditions.initialCash(), selection.shortPeriod(), selection.longPeriod(), conditions.recurringContribution(),
                conditions.currency() == null ? null : new PriceConversion(conditions.currency(), rate));
    }
}
