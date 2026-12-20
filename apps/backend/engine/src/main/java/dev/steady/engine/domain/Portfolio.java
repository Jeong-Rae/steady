package dev.steady.engine.domain;

import dev.steady.contract.Result;
import dev.steady.contract.Result.Candle;
import dev.steady.contract.Result.Fill;
import dev.steady.contract.Result.Point;
import dev.steady.contract.Result.Side;
import java.util.ArrayList;
import java.util.List;

public final class Portfolio {
    private final long initialCash;
    private final List<Fill> fills = new ArrayList<>();
    private final List<Point> series = new ArrayList<>();
    private long cash;
    private long shares;
    private long peak;
    private double maxDrawdown;

    public Portfolio(long initialCash) {
        if (initialCash <= 0) {
            throw new IllegalArgumentException("초기 투자금은 양수여야 합니다.");
        }
        this.initialCash = initialCash;
        cash = initialCash;
        peak = initialCash;
    }

    public void buy(Candle day) {
        long quantity = cash / day.open();
        if (shares > 0 || quantity == 0) {
            return;
        }
        shares = quantity;
        cash -= quantity * day.open();
        fills.add(new Fill(day.date(), Side.BUY, day.open(), quantity));
    }

    public void sell(Candle day) {
        if (shares == 0) {
            return;
        }
        cash += shares * day.open();
        fills.add(new Fill(day.date(), Side.SELL, day.open(), shares));
        shares = 0;
    }

    public void markClose(Candle day) {
        long equity = cash + day.close() * shares;
        series.add(new Point(day, equity));
        peak = Math.max(peak, equity);
        maxDrawdown = Math.max(maxDrawdown, (double) (peak - equity) / peak);
    }

    public Result result(String symbol) {
        long equity = series.getLast().equity();
        double cumulativeReturn = (double) (equity - initialCash) / initialCash;
        return new Result(symbol, "KRW", equity, cumulativeReturn, maxDrawdown,
                List.copyOf(series), List.copyOf(fills));
    }
}
