package dev.steady.engine.domain.shared.money;

import java.math.BigDecimal;

public sealed interface Money<T extends Money<T>> permits Won, Dollar {
    BigDecimal amount();

    Currency currency();

    T withAmount(BigDecimal amount);

    static void validate(BigDecimal amount) {
        if (amount.signum() < 0) {
            throw new IllegalArgumentException("잔액은 음수일 수 없습니다.");
        }
        if (amount.compareTo(BigDecimal.valueOf(Long.MAX_VALUE)) > 0) {
            throw new ArithmeticException("금액 범위를 초과했습니다.");
        }
    }

    default T plus(T other) {
        return withAmount(amount().add(other.amount()));
    }

    default T minus(T other) {
        return withAmount(amount().subtract(other.amount()));
    }

    default T times(long quantity) {
        return withAmount(amount().multiply(BigDecimal.valueOf(quantity)));
    }

    default long affordableSharesAt(T price) {
        if (price.amount().signum() <= 0) {
            throw new IllegalArgumentException("주가는 양수여야 합니다.");
        }
        return amount().divideToIntegralValue(price.amount()).longValueExact();
    }

    default T higherOf(T other) {
        return withAmount(amount().max(other.amount()));
    }

    default double returnSince(T baseline) {
        if (baseline.amount().signum() <= 0) {
            throw new IllegalArgumentException("기준 금액은 양수여야 합니다.");
        }
        return amount().subtract(baseline.amount()).doubleValue() / baseline.amount().doubleValue();
    }
}
