package dev.steady.contract;

public final class UnavailableTradingPeriodException extends RuntimeException {
    public UnavailableTradingPeriodException(String message) {
        super(message);
    }
}
