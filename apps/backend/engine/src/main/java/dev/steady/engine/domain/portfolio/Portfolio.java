package dev.steady.engine.domain.portfolio;

import dev.steady.engine.domain.portfolio.Fill.Side;
import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.shared.Instrument;
import dev.steady.engine.domain.shared.money.Dollar;
import dev.steady.engine.domain.shared.money.Money;
import dev.steady.engine.domain.shared.money.Won;
import dev.steady.engine.domain.strategy.TradeSignal;
import java.math.BigDecimal;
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

    public static Portfolio open(Instrument instrument, long initialCash) {
        if (initialCash <= 0) {
            throw new IllegalArgumentException("시작 투자금은 양수여야 합니다.");
        }
        return switch (instrument.currency()) {
            case KRW -> new Portfolio(instrument, new Won(initialCash));
            case USD -> new Portfolio(instrument, new Dollar(initialCash));
        };
    }

    private Portfolio(Instrument instrument, Money initialCash) {
        position = new Position(instrument);
        this.initialCash = initialCash;
        cash = initialCash;
        equity = initialCash;
        peak = initialCash;
    }

    /**
     * 신호에 따라 시가에 거래하고 종가로 자산을 평가합니다.
     *
     * <ul>
     *   <li>{@code throw IllegalArgumentException:} 마지막 평가일과 같거나 앞선 거래일</li>
     * </ul>
     */
    public void tradeDay(Candle day, TradeSignal signal) {
        requireNextTradingDay(day);
        if (cash instanceof Won) {
            day.close().longValueExact();
        }
        executeAtOpen(day, signal);
        recordClosingValuation(day);
    }

    /** 마지막 종가 기준의 성과와 거래 기록을 반환합니다. */
    public InvestmentResult result() {
        return new InvestmentResult(position.symbol(), equity,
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
        equity = liquidationValue(day.close());
        double change = equity.returnSince(peak);
        if (change > 0) {
            peak = equity;
        }
        maxDrawdown = Math.max(maxDrawdown, -change);

        series.add(new EquityPoint(day, equity));
    }

    private void buyAtOpen(Candle day) {
        boolean hasPosition = position.isOpen();
        if (hasPosition) {
            return;
        }

        switch (cash) {
            case Won balance -> {
                var price = new Won(day.open().longValueExact());
                long quantity = day.tradableShares(balance.affordableSharesAt(price));
                if (quantity > 0) {
                    buy(day, price, quantity, balance.minus(price.times(quantity)));
                }
            }
            case Dollar balance -> {
                var price = new Dollar(day.open());
                long quantity = day.tradableShares(balance.affordableSharesAt(price));
                if (quantity > 0) {
                    buy(day, price, quantity, balance.minus(price.times(quantity)));
                }
            }
        }
    }

    private void buy(Candle day, Money price, long quantity, Money remaining) {
        position.open(quantity);
        cash = remaining;
        fills.add(new Fill(day.date(), Side.BUY, price, quantity));
    }

    private Money liquidationValue(BigDecimal price) {
        return switch (cash) {
            case Won balance -> balance.plus(new Won(price.longValueExact()).times(position.shares()));
            case Dollar balance -> balance.plus(new Dollar(price).times(position.shares()));
        };
    }

    private void sellAtOpen(Candle day) {
        if (!position.isOpen()) {
            return;
        }

        Money price = switch (cash) {
            case Won ignored -> new Won(day.open().longValueExact());
            case Dollar ignored -> new Dollar(day.open());
        };
        cash = liquidationValue(day.open());
        fills.add(new Fill(day.date(), Side.SELL, price, position.shares()));
        position.close();
    }
}
