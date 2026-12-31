package dev.steady.app.backtest.domain.backtest;

import java.time.LocalDate;

public final class UnavailableTradingPeriodException extends RuntimeException {
    public enum Reason {
        OUTSIDE_HISTORY("선택한 기간이 주가 기록 범위를 벗어났어요."),
        NO_TRADING_DAYS("선택한 기간에 거래일이 없어요."),
        INSUFFICIENT_WARMUP("장기 이동평균을 계산하려면 시작일 전 주가 기록이 더 필요해요."),
        UNAVAILABLE_PERIOD("선택한 기간에는 투자 결과를 계산할 수 없어요.");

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
