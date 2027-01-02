package dev.steady.engine.application.port.out;

import dev.steady.engine.domain.marketdata.PriceHistory;
import dev.steady.engine.domain.shared.Instrument;

public interface PriceHistoryRepository {
    PriceHistory load(Instrument instrument);
}
