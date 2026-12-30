package dev.steady.engine.domain.shared.money;

import java.math.BigDecimal;

public sealed interface Money permits Won, Dollar {
    BigDecimal amount();

    Currency currency();

    static void validate(BigDecimal amount) {
        if (amount.signum() < 0) {
            throw new IllegalArgumentException("잔액은 음수일 수 없습니다.");
        }
        if (amount.compareTo(BigDecimal.valueOf(Long.MAX_VALUE)) > 0) {
            throw new ArithmeticException("금액 범위를 초과했습니다.");
        }
    }

    default double returnSince(Money baseline) {
        if (currency() != baseline.currency()) {
            throw new IllegalArgumentException("같은 통화의 금액만 비교할 수 있습니다.");
        }
        if (baseline.amount().signum() <= 0) {
            throw new IllegalArgumentException("기준 금액은 양수여야 합니다.");
        }
        return amount().subtract(baseline.amount()).doubleValue() / baseline.amount().doubleValue();
    }
}
