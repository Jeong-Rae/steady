package dev.steady.engine.domain.portfolio;

import dev.steady.engine.domain.marketdata.ClosingRate;
import dev.steady.engine.domain.portfolio.Fill.Side;
import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.shared.Instrument;
import dev.steady.engine.domain.shared.money.Currency;
import dev.steady.engine.domain.shared.money.Dollar;
import dev.steady.engine.domain.shared.money.Money;
import dev.steady.engine.domain.shared.money.Won;
import dev.steady.engine.domain.strategy.TradeSignal;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public final class Portfolio {
    private final Position position;
    private final List<Fill> fills = new ArrayList<>();
    private final List<EquityPoint> series = new ArrayList<>();

    private long totalContributed;
    private double drawdown;
    private Money cash;
    private Money equity;
    private double maxDrawdown;

    public static Portfolio open(Instrument instrument, long initialCash) {
        return open(instrument, initialCash, instrument.currency());
    }

    public static Portfolio open(Instrument instrument, long initialCash, Currency currency) {
        if (initialCash < 0) {
            throw new IllegalArgumentException("시작 투자금은 음수일 수 없습니다.");
        }
        return new Portfolio(instrument, initialCash, currency);
    }

    private Portfolio(Instrument instrument, long initialCash, Currency currency) {
        position = Position.empty(instrument);
        totalContributed = initialCash;
        cash = switch (currency) {
            case KRW -> new Won(initialCash);
            case USD -> new Dollar(initialCash);
        };
        equity = cash;
    }

    public void tradeDay(Candle day, TradeSignal signal) {
        tradeDay(day, signal, 0, false);
    }

    /** 시가 주문을 처리하고 종가로 손익을 계산한 뒤 납입금을 반영합니다. */
    public void tradeDay(Candle day, TradeSignal signal, long contribution, boolean buyOnContribution) {
        requireNextTradingDay(day);
        if (contribution < 0) {
            throw new IllegalArgumentException("납입금은 음수일 수 없습니다.");
        }
        if (cash instanceof Won) {
            day.close().longValueExact();
        }
        executeAtOpen(day, signal);
        var beforeDeposit = liquidationValue(day.close());
        if (totalContributed > 0) {
            // 납입으로 평가액이 늘어도 고점 대비 낙폭은 회복되지 않습니다.
            double dailyReturn = beforeDeposit.returnSince(equity);
            drawdown = Math.max(0, drawdown - (1 - drawdown) * dailyReturn);
            maxDrawdown = Math.max(maxDrawdown, drawdown);
        }
        equity = beforeDeposit;
        if (contribution > 0) {
            deposit(contribution);
            if (buyOnContribution) {
                buyAt(day, day.close());
            }
        }
        series.add(new EquityPoint(day, equity, cash, totalContributed, maxDrawdown));
    }

    private void deposit(long amount) {
        totalContributed = Math.addExact(totalContributed, amount);
        cash = add(cash, amount);
        equity = add(equity, amount);
    }

    private Money add(Money balance, long amount) {
        return switch (balance) {
            case Won won -> won.plus(new Won(amount));
            case Dollar dollar -> dollar.plus(new Dollar(amount));
        };
    }

    /** 마지막 종가 기준의 성과와 거래 기록을 반환합니다. */
    public InvestmentResult result(ClosingRate closingRate) {
        Money principal = switch (cash) {
            case Won ignored -> new Won(totalContributed);
            case Dollar ignored -> new Dollar(totalContributed);
        };
        double gain = totalContributed == 0 ? 0 : equity.returnSince(principal);
        return new InvestmentResult(position.symbol(), equity, gain, maxDrawdown, List.copyOf(series), List.copyOf(fills), closingRate);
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
            case BUY -> {
                if (!position.isOpen()) {
                    buyAt(day, day.open());
                }
            }
            case SELL -> sellAtOpen(day);
            case HOLD -> { }
        }
    }

    private void buyAt(Candle day, BigDecimal quote) {
        switch (cash) {
            case Won balance -> {
                var price = new Won(quote.longValueExact());
                long quantity = day.tradableShares(balance.affordableSharesAt(price));
                if (quantity > 0) {
                    buy(day, price, quantity, balance.minus(price.times(quantity)));
                }
            }
            case Dollar balance -> {
                var price = new Dollar(quote);
                long quantity = day.tradableShares(balance.affordableSharesAt(price));
                if (quantity > 0) {
                    buy(day, price, quantity, balance.minus(price.times(quantity)));
                }
            }
        }
    }

    private void buy(Candle day, Money price, long quantity, Money remaining) {
        position.buy(quantity);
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
