package dev.steady.app.backtest.domain.shared;

public final class InvalidBacktestException extends IllegalArgumentException {
    public enum Reason {
        MISSING_STRATEGY("투자 전략이 없습니다."),
        UNSUPPORTED_SYMBOL("지원하지 않는 종목입니다."),
        MISSING_DATES("시작일 또는 종료일이 없습니다."),
        REVERSED_DATES("시작일이 종료일보다 늦습니다."),
        INVALID_CONTRIBUTION("정기 납입액은 1부터 1억까지 입력하고 납입 주기를 선택해 주세요."),
        INVALID_CASH("초기 투자금은 1부터 1억까지 입력할 수 있습니다. 정기 납입 시 0도 가능합니다."),
        MISSING_PERIODS("단기 또는 장기 이동평균 기간이 없습니다."),
        INVALID_PERIODS("이동평균 기간이 양수가 아니거나 단기 기간이 장기 기간 이상입니다."),
        UNEXPECTED_PERIODS("매수 후 보유 전략에 이동평균 기간이 지정되었습니다.");

        private final String description;

        Reason(String description) {
            this.description = description;
        }
    }

    private final Reason reason;

    public InvalidBacktestException(Reason reason) {
        super(reason.description);
        this.reason = reason;
    }

    public Reason reason() {
        return reason;
    }
}
