package dev.steady.engine.domain.backtest;

import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.shared.money.Currency;
import java.math.BigDecimal;
import java.math.RoundingMode;

public record PriceConversion(Currency currency, BigDecimal wonPerDollar) {
    public PriceConversion {
        if (currency == null || wonPerDollar == null || wonPerDollar.signum() <= 0) {
            throw new IllegalArgumentException("통화와 양수인 환율이 필요합니다.");
        }
    }

    public Candle convert(Candle day) {
        return new Candle(day.date(), price(day.open()), price(day.high()), price(day.low()), price(day.close()),
                day.volume(), day.sharesPerOldShare());
    }

    private BigDecimal price(BigDecimal value) {
        return switch (currency) {
            case KRW -> value.multiply(wonPerDollar).setScale(0, RoundingMode.HALF_EVEN);
            case USD -> value.divide(wonPerDollar, 10, RoundingMode.HALF_EVEN).stripTrailingZeros();
        };
    }
}
