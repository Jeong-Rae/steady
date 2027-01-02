package dev.steady.app.backtest.adapter.in.web.dto;

import dev.steady.app.backtest.domain.result.ClosingRate;
import dev.steady.app.backtest.application.replay.InvestmentResultReplay;
import dev.steady.app.backtest.domain.result.InvestmentResult;
import dev.steady.app.backtest.domain.result.EquityPoint;
import dev.steady.app.backtest.domain.result.Fill;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

public record BacktestResponse(String symbol, String currency, ClosingRate closingRate, String finalEquity, double cumulativeReturn,
                               double maxDrawdown, List<Point> series, List<Trade> fills) {
    public static BacktestResponse from(InvestmentResult result) {
        return new BacktestResponse(result.symbol(), result.currency(),
                result.closingRate(), result.finalEquity().toPlainString(), result.cumulativeReturn(), result.maxDrawdown(),
                result.series().stream().map(Point::from).toList(), newestTrades(result.fills()));
    }

    private static List<Trade> newestTrades(List<Fill> fills) {
        return fills.stream().sorted(Comparator.comparing(Fill::date).reversed()).map(Trade::from).toList();
    }

    public record Point(DailyPrice candle, String equity, String cash, String totalContributed, double maxDrawdown) {
        static Point from(EquityPoint point) {
            var day = point.candle();
            var price = new DailyPrice(day.date(), day.open().toPlainString(), day.high().toPlainString(),
                    day.low().toPlainString(), day.close().toPlainString(), day.volume(), day.sharesPerOldShare());
            return new Point(price, point.equity().toPlainString(),
                    point.cash().toPlainString(), Long.toString(point.totalContributed()), point.maxDrawdown());
        }
    }

    public record DailyPrice(LocalDate date, String open, String high, String low, String close, long volume,
                             long sharesPerOldShare) {}

    public record Trade(LocalDate date, Fill.Side side, String price, long quantity) {
        static Trade from(Fill fill) {
            return new Trade(fill.date(), fill.side(), fill.price().toPlainString(), fill.quantity());
        }
    }

    public record ReplayStep(int start, boolean complete, String currency, ClosingRate closingRate, List<Point> series, List<Trade> fills,
                             String finalEquity, double cumulativeReturn, double maxDrawdown) {
        public static ReplayStep from(InvestmentResult result, InvestmentResultReplay.Step step) {
            return new ReplayStep(step.start(), step.complete(), result.currency(), result.closingRate(),
                    step.series().stream().map(Point::from).toList(), newestTrades(step.fills()),
                    step.finalEquity().toPlainString(), step.cumulativeReturn(), step.maxDrawdown());
        }
    }
}
