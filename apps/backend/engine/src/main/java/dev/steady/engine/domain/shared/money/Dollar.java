package dev.steady.engine.domain.shared.money;

import java.math.BigDecimal;

public record Dollar(BigDecimal amount) implements Money {
    public Dollar {
        if (amount.signum() < 0) {
            throw new IllegalArgumentException("잔액은 음수일 수 없습니다.");
        }
        if (amount.compareTo(BigDecimal.valueOf(Long.MAX_VALUE)) > 0) {
            throw new ArithmeticException("금액 범위를 초과했습니다.");
        }
    }

    public Dollar(long amount) {
        this(BigDecimal.valueOf(amount));
    }

    @Override
    public Currency currency() {
        return Currency.USD;
    }

    public Dollar plus(Dollar other) {
        return new Dollar(amount().add(other.amount()));
    }

    public Dollar minus(Dollar other) {
        return new Dollar(amount().subtract(other.amount()));
    }

    public Dollar times(long quantity) {
        return new Dollar(amount().multiply(BigDecimal.valueOf(quantity)));
    }

    public long affordableSharesAt(Dollar price) {
        if (price.amount().signum() <= 0) {
            throw new IllegalArgumentException("주가는 양수여야 합니다.");
        }
        return amount().divideToIntegralValue(price.amount()).longValueExact();
    }

    @Override
    public double returnSince(Money baseline) {
        if (!(baseline instanceof Dollar dollar)) {
            throw new IllegalArgumentException("같은 통화의 금액만 비교할 수 있습니다.");
        }
        if (dollar.amount.signum() == 0) {
            throw new IllegalArgumentException("기준 금액은 양수여야 합니다.");
        }
        return amount.subtract(dollar.amount).doubleValue() / dollar.amount.doubleValue();
    }
}
