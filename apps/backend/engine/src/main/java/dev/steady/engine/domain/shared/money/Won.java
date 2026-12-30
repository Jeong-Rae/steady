package dev.steady.engine.domain.shared.money;

import java.math.BigDecimal;

public record Won(BigDecimal amount) implements Money {
    public Won {
        Money.validate(amount);
    }

    public Won(long amount) {
        this(BigDecimal.valueOf(amount));
    }

    @Override
    public Currency currency() {
        return Currency.KRW;
    }

    public Won plus(Won other) {
        return new Won(amount().add(other.amount()));
    }

    public Won minus(Won other) {
        return new Won(amount().subtract(other.amount()));
    }

    public Won times(long quantity) {
        return new Won(amount().multiply(BigDecimal.valueOf(quantity)));
    }

    public long affordableSharesAt(Won price) {
        if (price.amount().signum() <= 0) {
            throw new IllegalArgumentException("주가는 양수여야 합니다.");
        }
        return amount().divideToIntegralValue(price.amount()).longValueExact();
    }
}
