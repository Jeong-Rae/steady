package dev.steady.engine.domain.shared.money;

import java.math.BigDecimal;

public record Dollar(BigDecimal amount) implements Money<Dollar> {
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

    @Override
    public Dollar withAmount(BigDecimal amount) {
        return new Dollar(amount);
    }
}
