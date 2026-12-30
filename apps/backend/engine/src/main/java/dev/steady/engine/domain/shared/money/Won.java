package dev.steady.engine.domain.shared.money;

public record Won(long amount) implements Money {
    public Won {
        if (amount < 0) {
            throw new IllegalArgumentException("잔액은 음수일 수 없습니다.");
        }
    }

    @Override
    public Currency currency() {
        return Currency.KRW;
    }

    public Won plus(Won other) {
        return new Won(Math.addExact(amount, other.amount));
    }

    public Won minus(Won other) {
        return new Won(amount - other.amount);
    }

    public Won times(long quantity) {
        return new Won(Math.multiplyExact(amount, quantity));
    }

    public long affordableSharesAt(Won price) {
        if (price.amount == 0) {
            throw new IllegalArgumentException("주가는 양수여야 합니다.");
        }
        return amount / price.amount;
    }

    @Override
    public double returnSince(Money baseline) {
        if (!(baseline instanceof Won won)) {
            throw new IllegalArgumentException("같은 통화의 금액만 비교할 수 있습니다.");
        }
        if (won.amount == 0) {
            throw new IllegalArgumentException("기준 금액은 양수여야 합니다.");
        }
        return (amount - won.amount) / (double) won.amount;
    }
}
