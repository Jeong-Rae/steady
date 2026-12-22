package dev.steady.engine.domain;

public final class InvalidBacktestException extends IllegalArgumentException {
    public InvalidBacktestException(String message) {
        super(message);
    }
}
