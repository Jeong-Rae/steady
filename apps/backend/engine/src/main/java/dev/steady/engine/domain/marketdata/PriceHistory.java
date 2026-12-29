package dev.steady.engine.domain.marketdata;

import dev.steady.engine.domain.backtest.Backtest;
import dev.steady.engine.domain.shared.Candle;
import java.time.LocalDate;
import java.util.List;

public final class PriceHistory {
    private final List<Candle> candles;

    public PriceHistory(List<Candle> candles) {
        this.candles = List.copyOf(candles);
        validatePrices();
    }

    public Candle firstTradingDay() {
        return candles.getFirst();
    }

    /**
     * 요청한 거래 기간과 이동평균 계산에 사용할 선행 일봉을 반환합니다.
     *
     * <ul>
     *   <li>{@code throw UnavailableTradingPeriodException:} 수집 범위를 벗어난 기간</li>
     *   <li>{@code throw UnavailableTradingPeriodException:} 요청 기간에 거래일 없음</li>
     * </ul>
     */
    public TradingWindow windowFor(Backtest backtest) {
        requireCoveredPeriod(backtest.start(), backtest.end());
        var history = historyThrough(backtest.end());
        int startIndex = countDaysBefore(history, backtest.start());

        boolean hasTradingDays = startIndex < history.size();
        if (!hasTradingDays) {
            throw new UnavailableTradingPeriodException(UnavailableTradingPeriodException.Reason.NO_TRADING_DAYS);
        }

        return new TradingWindow(history, startIndex);
    }

    private List<Candle> historyThrough(LocalDate end) {
        return candles.stream().takeWhile(day -> !day.date().isAfter(end)).toList();
    }

    private static int countDaysBefore(List<Candle> history, LocalDate start) {
        return (int) history.stream().takeWhile(day -> day.date().isBefore(start)).count();
    }

    private void validatePrices() {
        boolean hasNoPrices = candles.isEmpty();
        if (hasNoPrices) {
            throw new IllegalArgumentException("일봉이 없습니다.");
        }

        for (int index = 1; index < candles.size(); index++) {
            boolean isInOrder = candles.get(index).date().isAfter(candles.get(index - 1).date());
            if (!isInOrder) {
                throw new IllegalArgumentException("거래일 순서가 잘못되었습니다.");
            }
        }
    }

    private void requireCoveredPeriod(LocalDate start, LocalDate end) {
        boolean startsBeforeHistory = start.isBefore(firstTradingDay().date());
        boolean endsAfterHistory = end.isAfter(candles.getLast().date());
        boolean isOutsideHistory = startsBeforeHistory || endsAfterHistory;

        if (isOutsideHistory) {
            throw new UnavailableTradingPeriodException(UnavailableTradingPeriodException.Reason.OUTSIDE_HISTORY);
        }
    }
}
