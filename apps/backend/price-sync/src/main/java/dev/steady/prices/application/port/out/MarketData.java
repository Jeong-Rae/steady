package dev.steady.prices.application.port.out;

import dev.steady.prices.domain.Listing;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

public interface MarketData {
    PriceSource prices(Listing listing);

    interface ExchangeRates {
        Map<LocalDate, BigDecimal> fetch(LocalDate from, LocalDate to) throws IOException, InterruptedException;
    }
}
