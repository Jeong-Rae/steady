package dev.steady.engine.adapter.out.indicator;

import dev.steady.engine.application.port.out.CrossoverSignals;
import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.strategy.MovingAveragePeriods;
import dev.steady.engine.domain.strategy.TradeSignal;
import java.time.Duration;
import java.time.ZoneId;
import java.util.List;
import java.util.function.IntFunction;
import org.springframework.stereotype.Component;
import org.ta4j.core.BarSeries;
import org.ta4j.core.BaseBarSeriesBuilder;
import org.ta4j.core.BaseStrategy;
import org.ta4j.core.Strategy;
import org.ta4j.core.indicators.averages.SMAIndicator;
import org.ta4j.core.indicators.helpers.ClosePriceIndicator;
import org.ta4j.core.rules.CrossedDownIndicatorRule;
import org.ta4j.core.rules.CrossedUpIndicatorRule;

@Component
class Ta4jCrossoverSignals implements CrossoverSignals {
    private static final ZoneId EXCHANGE_ZONE = ZoneId.of("Asia/Seoul");

    @Override
    public IntFunction<TradeSignal> atClose(List<Candle> history, MovingAveragePeriods periods) {
        var strategy = crossoverStrategy(history, periods);
        return index -> signalAtClose(strategy, index);
    }

    private Strategy crossoverStrategy(List<Candle> history, MovingAveragePeriods periods) {
        var close = new ClosePriceIndicator(barSeries(history));
        var shortAverage = new SMAIndicator(close, periods.shortPeriod());
        var longAverage = new SMAIndicator(close, periods.longPeriod());

        return new BaseStrategy(new CrossedUpIndicatorRule(shortAverage, longAverage),
                new CrossedDownIndicatorRule(shortAverage, longAverage));
    }

    private TradeSignal signalAtClose(Strategy strategy, int previousDay) {
        boolean shouldBuy = strategy.shouldEnter(previousDay);
        if (shouldBuy) {
            return TradeSignal.BUY;
        }

        boolean shouldSell = strategy.shouldExit(previousDay);
        if (shouldSell) {
            return TradeSignal.SELL;
        }

        return TradeSignal.HOLD;
    }

    private BarSeries barSeries(List<Candle> history) {
        var series = new BaseBarSeriesBuilder().build();

        for (var day : history) {
            var closeTime = day.date().atTime(15, 30).atZone(EXCHANGE_ZONE);
            series.barBuilder().timePeriod(Duration.ofDays(1)).endTime(closeTime.toInstant())
                    .openPrice(day.open()).highPrice(day.high()).lowPrice(day.low())
                    .closePrice(day.close()).volume(day.volume()).add();
        }

        return series;
    }
}
