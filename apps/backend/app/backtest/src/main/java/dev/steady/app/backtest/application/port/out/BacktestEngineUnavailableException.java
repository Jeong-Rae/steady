package dev.steady.app.backtest.application.port.out;

public final class BacktestEngineUnavailableException extends RuntimeException {
    public BacktestEngineUnavailableException(Throwable cause) {
        super("거래 엔진에서 백테스트 결과를 받을 수 없습니다.", cause);
    }
}
