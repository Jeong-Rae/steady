package dev.steady.engine.domain.marketdata;

public final class UnavailableTradingPeriodException extends RuntimeException {
    public enum Reason {
        OUTSIDE_HISTORY("투자 기간이 일봉 수집 범위를 벗어났습니다."),
        NO_TRADING_DAYS("투자 기간에 거래일이 없습니다."),
        INSUFFICIENT_WARMUP("장기 이동평균 계산에 필요한 선행 일봉이 부족합니다.");

        private final String description;

        Reason(String description) {
            this.description = description;
        }
    }

    private final Reason reason;

    public UnavailableTradingPeriodException(Reason reason) {
        super(reason.description);
        this.reason = reason;
    }

    public Reason reason() {
        return reason;
    }
}
