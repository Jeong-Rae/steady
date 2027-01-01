package dev.steady.engine.domain.backtest;

import dev.steady.engine.domain.shared.InvalidInvestmentConditionsException.Reason;
import dev.steady.engine.domain.shared.InvalidInvestmentConditionsException;
import dev.steady.engine.domain.strategy.StrategySelection;
import dev.steady.engine.domain.shared.money.Currency;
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
        boolean missingFunds = initialCash == 0 && recurringContribution == null;
        if (missingFunds || initialCash < 0 || initialCash > 100_000_000L) {
            throw new InvalidInvestmentConditionsException(Reason.INVALID_CASH);
        }
    }
}
