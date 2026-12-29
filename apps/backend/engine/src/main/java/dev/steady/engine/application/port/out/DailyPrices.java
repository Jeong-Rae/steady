package dev.steady.engine.application.port.out;

import dev.steady.engine.domain.marketdata.PriceHistory;

public interface DailyPrices {
    PriceHistory load();
}
