package dev.steady.engine.domain.portfolio;

import dev.steady.engine.domain.portfolio.Fill.Side;
import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.shared.Instrument;
import dev.steady.engine.domain.shared.money.Dollar;
import dev.steady.engine.domain.shared.money.Money;
import dev.steady.engine.domain.shared.money.Won;
import dev.steady.engine.domain.strategy.TradeSignal;
import java.util.ArrayList;
import java.util.List;

public final class Portfolio<T extends Money<T>> {
    private final Position position;
    private final T initialCash;
    private final List<Fill> fills = new ArrayList<>();
    private final List<EquityPoint> series = new ArrayList<>();

    private T cash;
    private T equity;
    private T peak;
    private double maxDrawdown;

    public static Portfolio<?> open(Instrument instrument, long initialCash) {
        return switch (instrument.currency()) {
            case KRW -> new Portfolio<>(instrument, new Won(initialCash));
            case USD -> new Portfolio<>(instrument, new Dollar(initialCash));
        };
    }

    private Portfolio(Instrument instrument, T initialCash) {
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
        return new BacktestResult(position.symbol(), equity,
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
        equity = cash.plus(position.valueAt(cash.withAmount(day.close())));
        peak = peak.higherOf(equity);
        maxDrawdown = Math.max(maxDrawdown, -equity.returnSince(peak));

        series.add(new EquityPoint(day, equity));
    }

    private void buyAtOpen(Candle day) {
        boolean hasPosition = position.isOpen();
        if (hasPosition) {
            return;
        }

        var price = cash.withAmount(day.open());
        long quantity = day.tradableShares(cash.affordableSharesAt(price));
        boolean canBuy = quantity > 0;
        if (!canBuy) {
            return;
        }

        position.open(quantity);
        cash = cash.minus(position.valueAt(price));
        fills.add(new Fill(day.date(), Side.BUY, price, quantity));
    }

    private void sellAtOpen(Candle day) {
        boolean canSell = position.isOpen();
        if (!canSell) {
            return;
        }

        var price = cash.withAmount(day.open());
        cash = cash.plus(position.valueAt(price));
        fills.add(new Fill(day.date(), Side.SELL, price, position.shares()));
        position.close();
    }
}
