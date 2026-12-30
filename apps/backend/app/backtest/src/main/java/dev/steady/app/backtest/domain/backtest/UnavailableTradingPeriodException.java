package dev.steady.app.backtest.domain.backtest;

import java.time.LocalDate;

public final class UnavailableTradingPeriodException extends RuntimeException {
    public enum Reason {
        OUTSIDE_HISTORY("투자 기간이 일봉 수집 범위를 벗어났습니다."),
        NO_TRADING_DAYS("투자 기간에 거래일이 없습니다."),
        INSUFFICIENT_WARMUP("장기 이동평균 계산에 필요한 선행 일봉이 부족합니다."),
        UNAVAILABLE_PERIOD("선택한 기간에 백테스트를 실행할 수 없습니다.");

        private final String description;

        Reason(String description) {
            this.description = description;
        }
    }

    public record Warmup(int availableDays, LocalDate earliestStart) {}

    private final Reason reason;
    private final Warmup warmup;

    public UnavailableTradingPeriodException(Reason reason) {
        this(reason, null);
    }

    public UnavailableTradingPeriodException(Reason reason, Warmup warmup) {
        super(reason.description);
        this.reason = reason;
        this.warmup = warmup;
    }

    public Warmup warmup() {
        return warmup;
    }

    public Reason reason() {
        return reason;
    }
}
