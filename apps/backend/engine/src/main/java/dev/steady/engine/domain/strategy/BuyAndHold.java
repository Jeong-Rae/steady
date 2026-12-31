package dev.steady.engine.domain.strategy;

public final class BuyAndHold implements TradingStrategy {
    @Override
    public boolean buyOnContribution() {
        return true;
    }

    @Override
    public TradeSignal signalAtOpen(int tradingDay) {
        boolean isFirstTradingDay = tradingDay == 0;
        return isFirstTradingDay ? TradeSignal.BUY : TradeSignal.HOLD;
    }
}
