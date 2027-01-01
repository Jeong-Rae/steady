package dev.steady.engine.adapter.in.web.dto;

import dev.steady.engine.domain.marketdata.ClosingRate;
import dev.steady.engine.domain.portfolio.InvestmentResult;
import dev.steady.engine.domain.portfolio.EquityPoint;
import dev.steady.engine.domain.portfolio.Fill;
import dev.steady.engine.domain.shared.money.Dollar;
import dev.steady.engine.domain.shared.money.Money;
import dev.steady.engine.domain.shared.money.Won;
import java.time.LocalDate;
import java.util.List;

public record BacktestResponse(String symbol, String currency, ClosingRate closingRate, String finalEquity, double cumulativeReturn,
                               double maxDrawdown, List<Point> series, List<Trade> fills) {
    public static BacktestResponse from(InvestmentResult result) {
        return new BacktestResponse(result.symbol(), result.finalEquity().currency().name(),
                result.closingRate(), amount(result.finalEquity()), result.cumulativeReturn(), result.maxDrawdown(),
                result.series().stream().map(Point::from).toList(), result.fills().stream().map(Trade::from).toList());
    }

    private static String amount(Money money) {
        return switch (money) {
            case Won won -> Long.toString(won.amount());
            case Dollar dollar -> dollar.amount().toPlainString();
        };
    }

    public record Point(DailyPrice candle, String equity, String cash, String totalContributed, double maxDrawdown) {
        static Point from(EquityPoint point) {
            var day = point.candle();
            var price = new DailyPrice(day.date(), day.open().toPlainString(), day.high().toPlainString(),
                    day.low().toPlainString(), day.close().toPlainString(), day.volume(), day.sharesPerOldShare());
            return new Point(price, amount(point.equity()),
                    amount(point.cash()), Long.toString(point.totalContributed()), point.maxDrawdown());
        }
    }

    public record DailyPrice(LocalDate date, String open, String high, String low, String close, long volume,
                             long sharesPerOldShare) {}

    public record Trade(LocalDate date, Fill.Side side, String price, long quantity) {
        static Trade from(Fill fill) {
            return new Trade(fill.date(), fill.side(), amount(fill.price()), fill.quantity());
        }
    }
}
