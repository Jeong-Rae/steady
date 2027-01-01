package dev.steady.engine.domain.strategy;

@FunctionalInterface
public interface TradingStrategy {
    /** 첫 거래일을 0으로 두고 해당 거래일 시가에 적용할 신호를 반환합니다. */
    TradeSignal signalAtOpen(int tradingDay);

    default boolean buyOnContribution() {
        return false;
    }
}
