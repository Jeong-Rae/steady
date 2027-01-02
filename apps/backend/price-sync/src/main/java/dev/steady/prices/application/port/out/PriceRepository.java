package dev.steady.prices.application.port.out;

import dev.steady.prices.domain.Listing;
import dev.steady.prices.domain.history.RawPriceHistory;

public interface PriceRepository {
    RawPriceHistory load(Listing listing);
    void save(Listing listing, RawPriceHistory history);
}
