package dev.steady.app.backtest.domain;

import java.time.LocalDate;

public record Backtest(String symbol, LocalDate start, LocalDate end, long initialCash, StrategySelection strategy) {
    public Backtest {
        if (strategy == null) {
            throw new InvalidBacktestException("투자 전략을 선택하세요.");
        }

        boolean isSupportedSymbol = "005930".equals(symbol);
        boolean hasDates = start != null && end != null;
        boolean isDateRangeValid = hasDates && !start.isAfter(end);
        boolean isInitialCashValid = initialCash > 0 && initialCash <= 1_000_000_000_000L;
        boolean isValid = isSupportedSymbol && isDateRangeValid && isInitialCashValid;

        if (!isValid) {
            throw new InvalidBacktestException("종목, 기간 또는 초기 투자금을 확인하세요.");
        }
    }
}
