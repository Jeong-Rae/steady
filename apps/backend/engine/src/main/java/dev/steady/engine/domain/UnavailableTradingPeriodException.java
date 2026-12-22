package dev.steady.engine.domain;

public final class UnavailableTradingPeriodException extends RuntimeException {
    public UnavailableTradingPeriodException(String message) {
        super(message);
    }
}
