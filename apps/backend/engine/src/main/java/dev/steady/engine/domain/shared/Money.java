package dev.steady.engine.domain.shared;

import java.math.BigDecimal;

public record Money(BigDecimal amount) {
    public Money(long amount) {
        this(BigDecimal.valueOf(amount));
    }

    public Money {
        if (amount.signum() < 0) {
            throw new IllegalArgumentException("잔액은 음수일 수 없습니다.");
        }
        if (amount.compareTo(BigDecimal.valueOf(Long.MAX_VALUE)) > 0) {
            throw new ArithmeticException("금액 범위를 초과했습니다.");
        }
    }

    public Money plus(Money other) {
        return new Money(amount.add(other.amount));
    }

    public Money minus(Money other) {
        return new Money(amount.subtract(other.amount));
    }

    public Money times(long quantity) {
        return new Money(amount.multiply(BigDecimal.valueOf(quantity)));
    }

    public long affordableSharesAt(Money price) {
        if (price.amount.signum() <= 0) {
            throw new IllegalArgumentException("주가는 양수여야 합니다.");
        }
        return amount.divideToIntegralValue(price.amount).longValueExact();
    }

    public Money higherOf(Money other) {
        return amount.compareTo(other.amount) >= 0 ? this : other;
    }

    public double returnSince(Money baseline) {
        if (baseline.amount.signum() <= 0) {
            throw new IllegalArgumentException("기준 금액은 양수여야 합니다.");
        }
        return amount.subtract(baseline.amount).doubleValue() / baseline.amount.doubleValue();
    }
}
