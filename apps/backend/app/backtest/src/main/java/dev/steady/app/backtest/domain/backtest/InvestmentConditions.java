package dev.steady.app.backtest.domain.backtest;

import dev.steady.app.backtest.domain.shared.InvalidInvestmentConditionsException.Reason;
import dev.steady.app.backtest.domain.shared.InvalidInvestmentConditionsException;
import dev.steady.app.backtest.domain.strategy.StrategySelection;
import java.time.LocalDate;

public record InvestmentConditions(String symbol, LocalDate start, LocalDate end, long initialCash, StrategySelection strategy,
                                   RecurringContribution recurringContribution, Currency currency) {
    public InvestmentConditions(String symbol, LocalDate start, LocalDate end, long initialCash,
                                StrategySelection strategy, RecurringContribution recurringContribution) {
        this(symbol, start, end, initialCash, strategy, recurringContribution, null);
    }

    public InvestmentConditions(String symbol, LocalDate start, LocalDate end, long initialCash, StrategySelection strategy) {
        this(symbol, start, end, initialCash, strategy, null);
    }

    public InvestmentConditions {
        if (strategy == null) {
            throw new InvalidInvestmentConditionsException(Reason.MISSING_STRATEGY);
        }

        if (symbol == null || symbol.isBlank()) {
            throw new InvalidInvestmentConditionsException(Reason.UNSUPPORTED_SYMBOL);
        }
        if (start == null || end == null) {
            throw new InvalidInvestmentConditionsException(Reason.MISSING_DATES);
        }
        if (start.isAfter(end)) {
            throw new InvalidInvestmentConditionsException(Reason.REVERSED_DATES);
        }
        long limit = currency == Currency.USD ? 100_000L : 100_000_000L;
        if (recurringContribution != null && recurringContribution.amount() > limit) {
            throw new InvalidInvestmentConditionsException(Reason.INVALID_CONTRIBUTION);
        }
        boolean missingFunds = initialCash == 0 && recurringContribution == null;
        if (missingFunds || initialCash < 0 || initialCash > limit) {
            throw new InvalidInvestmentConditionsException(Reason.INVALID_CASH);
        }
    }
}
