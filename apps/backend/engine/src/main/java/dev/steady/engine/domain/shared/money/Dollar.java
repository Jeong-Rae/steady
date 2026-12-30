package dev.steady.engine.domain.shared.money;

import java.math.BigDecimal;

public record Dollar(BigDecimal amount) implements Money {
    public Dollar {
        Money.validate(amount);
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
}
