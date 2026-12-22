package dev.steady.app.backtest.domain;

public final class InvalidBacktestException extends IllegalArgumentException {
    public InvalidBacktestException(String message) {
        super(message);
    }
}
