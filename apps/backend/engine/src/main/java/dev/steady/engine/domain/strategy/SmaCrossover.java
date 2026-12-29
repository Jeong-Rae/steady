package dev.steady.engine.domain.strategy;

import java.util.function.IntFunction;

public final class SmaCrossover implements TradingStrategy {
    private final int firstTradingDay;
    private final IntFunction<TradeSignal> closingSignals;

    public SmaCrossover(int firstTradingDay, IntFunction<TradeSignal> closingSignals) {
        this.firstTradingDay = firstTradingDay;
        this.closingSignals = closingSignals;
    }

    @Override
    public TradeSignal signalAtOpen(int tradingDay) {
        boolean isFirstTradingDay = tradingDay == 0;
        if (isFirstTradingDay) {
            return TradeSignal.HOLD;
        }

        int previousClose = firstTradingDay + tradingDay - 1;
        return closingSignals.apply(previousClose);
    }
}
