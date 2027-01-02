package dev.steady.engine.application.port.out;

import dev.steady.engine.domain.marketdata.ExchangeRateHistory;

public interface ExchangeRateRepository {
    ExchangeRateHistory load();
}
