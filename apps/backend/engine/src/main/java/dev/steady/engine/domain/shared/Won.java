package dev.steady.engine.domain.shared;

public record Won(long amount) implements Money<Won> {
    public Won {
        boolean isNegative = amount < 0;
        if (isNegative) {
            throw new IllegalArgumentException("원화 잔액은 음수일 수 없습니다.");
        }
    }

    @Override
    public Won plus(Won other) {
        return new Won(Math.addExact(amount, other.amount));
    }

    @Override
    public Won minus(Won other) {
        return new Won(Math.subtractExact(amount, other.amount));
    }

    @Override
    public Won times(long quantity) {
        return new Won(Math.multiplyExact(amount, quantity));
    }

    @Override
    public long affordableSharesAt(Won price) {
        boolean isPositivePrice = price.amount > 0;
        if (!isPositivePrice) {
            throw new IllegalArgumentException("주가는 양수여야 합니다.");
        }

        return amount / price.amount;
    }

    @Override
    public double returnSince(Won baseline) {
        boolean hasBaseline = baseline.amount > 0;
        if (!hasBaseline) {
            throw new IllegalArgumentException("기준 금액은 양수여야 합니다.");
        }

        return (double) (amount - baseline.amount) / baseline.amount;
    }

    public Won higherOf(Won other) {
        return amount >= other.amount ? this : other;
    }

    @Override
    public String currency() {
        return "KRW";
    }
}
