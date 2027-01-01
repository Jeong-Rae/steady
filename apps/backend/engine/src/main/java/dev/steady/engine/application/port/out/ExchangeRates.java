package dev.steady.engine.application.port.out;

import dev.steady.engine.domain.marketdata.ClosingRate;
import java.time.LocalDate;

public interface ExchangeRates {
    ClosingRate closeOnOrBefore(LocalDate date);
}
