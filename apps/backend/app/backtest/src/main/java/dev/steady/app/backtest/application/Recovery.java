package dev.steady.app.backtest.application;

import dev.steady.app.backtest.domain.InvalidBacktestException;
import dev.steady.app.backtest.domain.UnavailableTradingPeriodException;

public enum Recovery {
    CHECK_SETTINGS("투자 조건을 확인하고 다시 실행해 주세요."),
    EDIT_CASH("초기 투자금을 1원부터 1억 원 사이로 입력해 주세요."),
    EDIT_DATES("거래일이 포함되도록 시작일과 종료일을 조정해 주세요."),
    DELAY_START("시작일을 늦추거나 장기 이동평균 기간을 줄여 주세요."),
    EDIT_PERIODS("단기 기간은 1일 이상, 장기 기간은 단기보다 길게 입력해 주세요."),
    EDIT_STRATEGY("투자 전략을 선택하고 해당 전략에 필요한 조건만 입력해 주세요."),
    RELOAD("삼성전자(005930)를 사용하도록 페이지를 새로고침해 주세요."),
    RETRY("잠시 후 같은 조건으로 다시 시도해 주세요.");

    private final String suggestion;

    Recovery(String suggestion) {
        this.suggestion = suggestion;
    }

    public String suggestion() {
        return suggestion;
    }

    public static Recovery forInput(InvalidBacktestException.Reason reason) {
        return switch (reason) {
            case INVALID_CASH -> EDIT_CASH;
            case MISSING_DATES, REVERSED_DATES -> EDIT_DATES;
            case MISSING_PERIODS, INVALID_PERIODS -> EDIT_PERIODS;
            case MISSING_STRATEGY, UNEXPECTED_PERIODS -> EDIT_STRATEGY;
            case UNSUPPORTED_SYMBOL -> RELOAD;
        };
    }

    public static Recovery forPeriod(UnavailableTradingPeriodException.Reason reason) {
        return switch (reason) {
            case INSUFFICIENT_WARMUP -> DELAY_START;
            case OUTSIDE_HISTORY, NO_TRADING_DAYS, UNAVAILABLE_PERIOD -> EDIT_DATES;
        };
    }
}
