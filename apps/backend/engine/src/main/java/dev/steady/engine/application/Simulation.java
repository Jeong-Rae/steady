package dev.steady.engine.application;

import dev.steady.contract.Backtest;
import dev.steady.contract.Result;
import dev.steady.contract.Result.Candle;
import dev.steady.engine.application.port.in.RunBacktest;
import dev.steady.engine.application.port.out.DailyPrices;
import dev.steady.engine.domain.Portfolio;
import java.time.Duration;
import java.time.ZoneId;
import java.util.List;
import org.springframework.stereotype.Service;
import org.ta4j.core.BaseBarSeriesBuilder;
import org.ta4j.core.BaseStrategy;
import org.ta4j.core.Strategy;
import org.ta4j.core.indicators.averages.SMAIndicator;
import org.ta4j.core.indicators.helpers.ClosePriceIndicator;
import org.ta4j.core.rules.CrossedDownIndicatorRule;
import org.ta4j.core.rules.CrossedUpIndicatorRule;

@Service
class Simulation implements RunBacktest {
    private final DailyPrices prices;

    Simulation(DailyPrices prices) {
        this.prices = prices;
    }

    @Override
    public Result run(Backtest request) {
        var history = prices.load();
        if (request.start().isBefore(history.getFirst().date()) || request.end().isAfter(history.getLast().date())) {
            throw new IllegalArgumentException("수집 범위를 벗어났습니다.");
        }
        var days = history.stream().takeWhile(day -> !day.date().isAfter(request.end())).toList();
        int first = (int) days.stream().takeWhile(day -> day.date().isBefore(request.start())).count();
        if (first == days.size()) {
            throw new IllegalArgumentException("거래일이 없습니다.");
        }

        var portfolio = new Portfolio(request.initialCash());
        switch (request.strategy()) {
            case BUY_AND_HOLD -> {
                portfolio.buy(days.get(first));
                days.subList(first, days.size()).forEach(portfolio::markClose);
            }
            case SMA_CROSSOVER -> tradeCrossovers(request, days, first, portfolio);
        }
        return portfolio.result(request.symbol());
    }

    private void tradeCrossovers(Backtest request, List<Candle> days, int first, Portfolio portfolio) {
        if (first < request.longPeriod()) {
            throw new IllegalArgumentException("선행 일봉이 부족합니다.");
        }
        var strategy = crossover(request, days);
        for (int i = first; i < days.size(); i++) {
            var day = days.get(i);
            if (i > first && strategy.shouldEnter(i - 1)) {
                portfolio.buy(day);
            } else if (i > first && strategy.shouldExit(i - 1)) {
                portfolio.sell(day);
            }
            portfolio.markClose(day);
        }
    }

    private Strategy crossover(Backtest request, List<Candle> days) {
        var series = new BaseBarSeriesBuilder().build();
        for (var day : days) {
            var closeTime = day.date().atTime(15, 30).atZone(ZoneId.of("Asia/Seoul"));
            series.barBuilder().timePeriod(Duration.ofDays(1)).endTime(closeTime.toInstant())
                    .openPrice(day.open()).highPrice(day.high()).lowPrice(day.low())
                    .closePrice(day.close()).volume(day.volume()).add();
        }
        var close = new ClosePriceIndicator(series);
        var fast = new SMAIndicator(close, request.shortPeriod());
        var slow = new SMAIndicator(close, request.longPeriod());
        return new BaseStrategy(new CrossedUpIndicatorRule(fast, slow), new CrossedDownIndicatorRule(fast, slow));
    }
}
