package dev.steady.engine.domain;

import dev.steady.contract.Candle;
import dev.steady.contract.EquityPoint;
import dev.steady.contract.Fill;
import dev.steady.contract.Fill.Side;
import java.util.ArrayList;
import java.util.List;

public final class Portfolio {
    private final long initialCash;
    private final List<Fill> fills = new ArrayList<>();
    private final List<EquityPoint> series = new ArrayList<>();

    private long cash;
    private long shares;
    private long peak;
    private double maxDrawdown;

    public Portfolio(long initialCash) {
        boolean hasInitialCash = initialCash > 0;
        if (!hasInitialCash) {
            throw new IllegalArgumentException("초기 투자금은 양수여야 합니다.");
        }

        this.initialCash = initialCash;
        cash = initialCash;
        peak = initialCash;
    }

    public void tradeAtOpen(TradeSignal signal, Candle day) {
        switch (signal) {
            case BUY -> buy(day);
            case SELL -> sell(day);
            case HOLD -> { }
        }
    }

    public void buy(Candle day) {
        boolean hasPosition = shares > 0;
        boolean canBuyOneShare = cash >= day.open();
        boolean canOpenPosition = !hasPosition && canBuyOneShare;

        if (!canOpenPosition) {
            return;
        }

        long quantity = cash / day.open();
        shares = quantity;
        cash -= quantity * day.open();
        fills.add(new Fill(day.date(), Side.BUY, day.open(), quantity));
    }

    public void sell(Candle day) {
        boolean hasPosition = shares > 0;
        if (!hasPosition) {
            return;
        }

        cash += shares * day.open();
        fills.add(new Fill(day.date(), Side.SELL, day.open(), shares));
        shares = 0;
    }

    public void markClose(Candle day) {
        long equity = cash + day.close() * shares;
        series.add(new EquityPoint(day, equity));

        peak = Math.max(peak, equity);
        maxDrawdown = Math.max(maxDrawdown, (double) (peak - equity) / peak);
    }

    /**
     * 마지막 거래일의 종가 기준 자산을 반환합니다.
     *
     * <ul>
     *   <li>{@code throw IllegalStateException:} 종가로 평가한 거래일 없음</li>
     * </ul>
     */
    public long finalEquity() {
        boolean hasClosingValuations = !series.isEmpty();
        if (!hasClosingValuations) {
            throw new IllegalStateException("종가로 평가한 거래일이 없습니다.");
        }

        return series.getLast().equity();
    }

    /**
     * 마지막 거래일 기준 누적 수익률을 반환합니다.
     *
     * <ul>
     *   <li>{@code throw IllegalStateException:} 종가로 평가한 거래일 없음</li>
     * </ul>
     */
    public double cumulativeReturn() {
        return (double) (finalEquity() - initialCash) / initialCash;
    }

    public double maxDrawdown() {
        return maxDrawdown;
    }

    public List<EquityPoint> series() {
        return List.copyOf(series);
    }

    public List<Fill> fills() {
        return List.copyOf(fills);
    }
}
