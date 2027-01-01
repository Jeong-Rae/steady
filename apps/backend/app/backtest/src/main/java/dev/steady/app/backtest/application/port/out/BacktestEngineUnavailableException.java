package dev.steady.app.backtest.application.port.out;

import java.util.UUID;

public final class BacktestEngineUnavailableException extends RuntimeException {
    private final UUID requestId;

    public BacktestEngineUnavailableException(UUID requestId, Throwable cause) {
        super("거래 엔진에서 투자 결과를 받지 못했어요.", cause);
        this.requestId = requestId;
    }

    public UUID requestId() {
        return requestId;
    }
}
