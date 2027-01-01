package dev.steady.app.backtest.application.execution;

import dev.steady.app.backtest.application.port.out.ExchangeRateClient;
import dev.steady.app.backtest.domain.backtest.Currency;
import java.math.BigDecimal;
import java.math.RoundingMode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CurrencyConverter {
    private final ExchangeRateClient rates;

    public BigDecimal convert(BigDecimal amount, Currency from, Currency to) {
        if (from == to) {
            return amount;
        }
        var rate = rates.wonPerDollar();
        return switch (to) {
            case KRW -> amount.multiply(rate).setScale(0, RoundingMode.HALF_EVEN);
            case USD -> amount.divide(rate, 3, RoundingMode.HALF_EVEN);
        };
    }
}
