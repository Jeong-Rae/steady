package dev.steady.contract;

import java.time.LocalDate;

public record Backtest(String symbol, Strategy strategy, LocalDate start, LocalDate end,
                       long initialCash, Integer shortPeriod, Integer longPeriod) {
    public enum Strategy { BUY_AND_HOLD, SMA_CROSSOVER }

    public Backtest {
        if (!"005930".equals(symbol) || strategy == null || start == null || end == null
                || start.isAfter(end) || initialCash <= 0 || initialCash > 1_000_000_000_000L) {
            throw new IllegalArgumentException("종목, 전략, 기간 또는 초기 투자금을 확인하세요.");
        }
        if (strategy == Strategy.SMA_CROSSOVER) {
            if (shortPeriod == null || longPeriod == null || shortPeriod < 1 || shortPeriod >= longPeriod) {
                throw new IllegalArgumentException("이동평균 기간을 확인하세요.");
            }
        } else if (shortPeriod != null || longPeriod != null) {
            throw new IllegalArgumentException("이동평균 기간은 교차 전략에만 사용할 수 있습니다.");
        }
    }
}
