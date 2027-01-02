package dev.steady.engine.domain.marketdata;

import dev.steady.engine.domain.backtest.InvestmentConditions;
import dev.steady.engine.domain.shared.Candle;
import java.time.LocalDate;
import java.util.List;

public final class PriceHistory {
    private final List<Candle> candles;

    public static PriceHistory of(List<Candle> candles) {
        return new PriceHistory(List.copyOf(candles));
    }

    private PriceHistory(List<Candle> candles) {
        this.candles = candles;
        if (candles.isEmpty()) {
            throw new IllegalArgumentException("일봉이 없습니다.");
        }
        for (int i = 1; i < candles.size(); i++) {
            if (!candles.get(i).date().isAfter(candles.get(i - 1).date())) {
                throw new IllegalArgumentException("거래일은 중복 없이 오름차순이어야 합니다.");
            }
        }
    }

    public Candle firstTradingDay() {
        return candles.getFirst();
    }

    public LocalDate firstTradingDate() {
        return firstTradingDay().date();
    }

    public LocalDate lastTradingDate() {
        return candles.getLast().date();
    }

    /**
     * 요청한 거래 기간과 이동평균 계산에 사용할 선행 일봉을 반환합니다.
     *
     * <ul>
     *   <li>{@code throw UnavailableTradingPeriodException:} 수집 범위를 벗어난 기간</li>
     *   <li>{@code throw UnavailableTradingPeriodException:} 요청 기간에 거래일 없음</li>
     * </ul>
     */
    public TradingWindow windowFor(InvestmentConditions conditions) {
        requireCoveredPeriod(conditions.start(), conditions.end());
        var history = historyThrough(conditions.end());
        int startIndex = countDaysBefore(history, conditions.start());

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

    private void requireCoveredPeriod(LocalDate start, LocalDate end) {
        boolean startsBeforeHistory = start.isBefore(firstTradingDate());
        boolean endsAfterHistory = end.isAfter(lastTradingDate());
        boolean isOutsideHistory = startsBeforeHistory || endsAfterHistory;

        if (isOutsideHistory) {
            throw new UnavailableTradingPeriodException(UnavailableTradingPeriodException.Reason.OUTSIDE_HISTORY);
        }
    }
}
