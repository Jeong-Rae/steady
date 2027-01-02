package dev.steady.prices.application.port.out;

import dev.steady.prices.domain.history.ExchangeRateHistory;

public interface ExchangeRateRepository {
    ExchangeRateHistory load();
    void save(ExchangeRateHistory history);
}
