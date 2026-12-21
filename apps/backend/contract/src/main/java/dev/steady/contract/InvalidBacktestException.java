package dev.steady.contract;

public final class InvalidBacktestException extends IllegalArgumentException {
    public InvalidBacktestException(String message) {
        super(message);
    }
}
