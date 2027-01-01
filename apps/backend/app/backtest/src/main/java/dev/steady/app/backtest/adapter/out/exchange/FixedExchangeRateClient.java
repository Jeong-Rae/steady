package dev.steady.app.backtest.adapter.out.exchange;

import dev.steady.app.backtest.application.port.out.ExchangeRateClient;
import java.math.BigDecimal;
import org.springframework.stereotype.Component;

@Component
class FixedExchangeRateClient implements ExchangeRateClient {
    @Override
    public BigDecimal wonPerDollar() {
        return BigDecimal.valueOf(1_500);
    }
}
