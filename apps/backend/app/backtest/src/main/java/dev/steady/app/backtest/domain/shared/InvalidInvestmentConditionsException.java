package dev.steady.app.backtest.domain.shared;

public final class InvalidInvestmentConditionsException extends IllegalArgumentException {
    public enum Reason {
        MISSING_STRATEGY("투자 전략을 선택하지 않았어요."),
        UNSUPPORTED_SYMBOL("이 종목은 투자 결과를 계산할 수 없어요."),
        MISSING_DATES("시작일이나 종료일이 빠졌어요."),
        REVERSED_DATES("시작일이 종료일보다 늦어요."),
        INVALID_CONTRIBUTION("한 번에 넣을 금액과 납입 주기를 확인해 주세요."),
        INVALID_CASH("시작 투자금이 입력 가능한 범위를 벗어났어요."),
        MISSING_PERIODS("단기 또는 장기 이동평균 기간이 빠졌어요."),
        INVALID_PERIODS("이동평균 기간을 확인해 주세요."),
        UNEXPECTED_PERIODS("매수 후 보유에는 이동평균 기간이 필요 없어요.");

        private final String description;

        Reason(String description) {
            this.description = description;
        }
    }

    private final Reason reason;

    public InvalidInvestmentConditionsException(Reason reason) {
        super(reason.description);
        this.reason = reason;
    }

    public Reason reason() {
        return reason;
    }
}
