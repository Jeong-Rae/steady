package dev.steady.engine.domain.shared.money;

import java.math.BigDecimal;

public record Won(BigDecimal amount) implements Money<Won> {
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

    @Override
    public Won withAmount(BigDecimal amount) {
        return new Won(amount);
    }
}
