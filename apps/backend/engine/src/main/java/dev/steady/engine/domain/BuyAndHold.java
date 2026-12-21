package dev.steady.engine.domain;

public final class BuyAndHold implements TradingStrategy {
    @Override
    public TradeSignal signalAtOpen(int tradingDay) {
        boolean isFirstTradingDay = tradingDay == 0;
        return isFirstTradingDay ? TradeSignal.BUY : TradeSignal.HOLD;
    }
}
