package dev.steady.app.backtest.domain.backtest;

import dev.steady.app.backtest.domain.shared.InvalidBacktestException.Reason;
import dev.steady.app.backtest.domain.shared.InvalidBacktestException;
import dev.steady.app.backtest.domain.strategy.StrategySelection;
import java.time.LocalDate;
import java.util.Set;

public record Backtest(String symbol, LocalDate start, LocalDate end, long initialCash, StrategySelection strategy) {
    private static final Set<String> SUPPORTED_SYMBOLS = Set.of("005930", "AAPL", "SPY", "QQQ");

    public Backtest {
        if (strategy == null) {
            throw new InvalidBacktestException(Reason.MISSING_STRATEGY);
        }

        if (symbol == null || !SUPPORTED_SYMBOLS.contains(symbol)) {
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
