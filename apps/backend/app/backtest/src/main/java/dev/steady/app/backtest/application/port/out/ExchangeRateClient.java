package dev.steady.app.backtest.application.port.out;

import java.math.BigDecimal;

public interface ExchangeRateClient {
    BigDecimal wonPerDollar();
}
