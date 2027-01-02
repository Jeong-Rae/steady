package dev.steady.engine.domain.marketdata;

import dev.steady.engine.domain.backtest.InvestmentConditions;
import dev.steady.engine.domain.backtest.PriceConversion;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException.Reason;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException.Warmup;
import dev.steady.engine.domain.portfolio.Portfolio;
import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.strategy.MovingAveragePeriods;
import dev.steady.engine.domain.strategy.TradingStrategy;
import java.time.LocalDate;
import java.util.List;

public record TradingWindow(List<Candle> historyThroughEnd, int firstTradingDayIndex) {
    public TradingWindow {
        historyThroughEnd = List.copyOf(historyThroughEnd);
        if (firstTradingDayIndex < 0 || firstTradingDayIndex >= historyThroughEnd.size()) {
            throw new IllegalArgumentException("거래 구간에 첫 거래일이 필요합니다.");
        }
    }

    public LocalDate lastTradingDate() {
        return historyThroughEnd.getLast().date();
    }

    public TradingWindow convertPrices(PriceConversion conversion) {
        var days = historyThroughEnd.subList(firstTradingDayIndex, historyThroughEnd.size());
        return new TradingWindow(days.stream().map(conversion::convert).toList(), 0);
    }

    public void replay(TradingStrategy strategy, Portfolio portfolio, InvestmentConditions conditions) {
        var days = historyThroughEnd.subList(firstTradingDayIndex, historyThroughEnd.size());
        var plan = conditions.recurringContribution();
        var from = conditions.start();
        for (int index = 0; index < days.size(); index++) {
            var day = days.get(index);
            long contribution = plan == null ? 0 : plan.amountDue(from, day.date());
            portfolio.tradeDay(day, strategy.signalAtOpen(index), contribution, strategy.buyOnContribution());
            from = day.date().plusDays(1);
        }
    }

    /**
     * 이동평균 교차 전략에 필요한 선행 거래일 수를 확인합니다.
     *
     * <ul>
     *   <li>{@code throw UnavailableTradingPeriodException:} 장기 이동평균 계산에 필요한 선행 거래일 부족</li>
     * </ul>
     */
    public void requireWarmup(MovingAveragePeriods periods) {
        int requiredDays = periods.longPeriod();
        if (firstTradingDayIndex < requiredDays) {
            LocalDate earliestStart = requiredDays < historyThroughEnd.size()
                    ? historyThroughEnd.get(requiredDays - 1).date().plusDays(1)
                    : null;
            throw new UnavailableTradingPeriodException(Reason.INSUFFICIENT_WARMUP,
                    new Warmup(firstTradingDayIndex, earliestStart));
        }
    }
}
