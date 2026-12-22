package dev.steady.app.backtest.domain;

public final class UnavailableTradingPeriodException extends RuntimeException {
    public UnavailableTradingPeriodException(String message) {
        super(message);
    }
}
