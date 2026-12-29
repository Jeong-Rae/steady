package dev.steady.engine.domain.portfolio;

import dev.steady.engine.domain.portfolio.Fill.Side;
import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.shared.Instrument;
import dev.steady.engine.domain.shared.Money;
import dev.steady.engine.domain.strategy.TradeSignal;
import java.util.ArrayList;
import java.util.List;

public final class Portfolio {
    private final Position position;
    private final Money initialCash;
    private final List<Fill> fills = new ArrayList<>();
    private final List<EquityPoint> series = new ArrayList<>();

    private Money cash;
    private Money equity;
    private Money peak;
    private double maxDrawdown;

    public Portfolio(Instrument instrument, Money initialCash) {
        boolean hasCapital = initialCash.amount().signum() > 0;
        if (!hasCapital) {
            throw new IllegalArgumentException("초기 투자금은 양수여야 합니다.");
        }

        position = new Position(instrument);
        this.initialCash = initialCash;
        cash = initialCash;
        equity = initialCash;
        peak = initialCash;
    }

    /**
     * 시가에 신호를 실행하고 종가로 자산을 평가합니다.
     *
     * <ul>
     *   <li>{@code throw IllegalArgumentException:} 마지막 평가일과 같거나 앞선 거래일</li>
     * </ul>
     */
    public void tradeDay(Candle day, TradeSignal signal) {
        requireNextTradingDay(day);
        executeAtOpen(day, signal);
        recordClosingValuation(day);
    }

    /** 마지막 종가 기준의 성과와 거래 기록을 반환합니다. */
    public BacktestResult result() {
        return new BacktestResult(position.symbol(), position.currency(), equity.amount(),
                equity.returnSince(initialCash), maxDrawdown, List.copyOf(series), List.copyOf(fills));
    }

    private void requireNextTradingDay(Candle day) {
        boolean hasPreviousDay = !series.isEmpty();
        boolean isOutOfOrder = hasPreviousDay && !series.getLast().precedes(day);
        if (isOutOfOrder) {
            throw new IllegalArgumentException("이미 평가한 거래일 이후의 일봉이 필요합니다.");
        }
    }

    private void executeAtOpen(Candle day, TradeSignal signal) {
        switch (signal) {
            case BUY -> buyAtOpen(day);
            case SELL -> sellAtOpen(day);
            case HOLD -> { }
        }
    }

    private void recordClosingValuation(Candle day) {
        equity = cash.plus(position.valueAt(new Money(day.close())));
        peak = peak.higherOf(equity);
        maxDrawdown = Math.max(maxDrawdown, -equity.returnSince(peak));

        series.add(new EquityPoint(day, equity.amount()));
    }

    private void buyAtOpen(Candle day) {
        boolean hasPosition = position.isOpen();
        if (hasPosition) {
            return;
        }

        var price = new Money(day.open());
        long quantity = day.tradableShares(cash.affordableSharesAt(price));
        boolean canBuy = quantity > 0;
        if (!canBuy) {
            return;
        }

        position.open(quantity);
        cash = cash.minus(position.valueAt(price));
        fills.add(new Fill(day.date(), Side.BUY, day.open(), quantity));
    }

    private void sellAtOpen(Candle day) {
        boolean canSell = position.isOpen();
        if (!canSell) {
            return;
        }

        cash = cash.plus(position.valueAt(new Money(day.open())));
        fills.add(new Fill(day.date(), Side.SELL, day.open(), position.shares()));
        position.close();
    }
}
