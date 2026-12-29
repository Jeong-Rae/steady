package dev.steady.engine.domain.backtest;

import dev.steady.engine.domain.shared.Instrument;
import dev.steady.engine.domain.shared.InvalidBacktestException.Reason;
import dev.steady.engine.domain.shared.InvalidBacktestException;
import dev.steady.engine.domain.strategy.StrategySelection;
import java.time.LocalDate;

public record Backtest(Instrument instrument, LocalDate start, LocalDate end, long initialCash, StrategySelection strategy) {
    public Backtest(String symbol, LocalDate start, LocalDate end, long initialCash, StrategySelection strategy) {
        this(Instrument.forSymbol(symbol), start, end, initialCash, strategy);
    }

    public Backtest {
        if (strategy == null) {
            throw new InvalidBacktestException(Reason.MISSING_STRATEGY);
        }

        if (instrument == null) {
            throw new InvalidBacktestException(Reason.UNSUPPORTED_SYMBOL);
        }
        if (start == null || end == null) {
            throw new InvalidBacktestException(Reason.MISSING_DATES);
        }
        if (start.isAfter(end)) {
            throw new InvalidBacktestException(Reason.REVERSED_DATES);
        }
        if (initialCash < 1 || initialCash > 100_000_000L) {
            throw new InvalidBacktestException(Reason.INVALID_CASH);
        }
    }
}
