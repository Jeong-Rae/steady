package dev.steady.prices.application.port.out;

import dev.steady.prices.domain.Listing;
import dev.steady.prices.domain.price.DailyPrice;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.NavigableMap;

public interface MarketStorage {
    Publication begin();

    interface Publication {
        Instruments instruments();
        Prices prices();
        Rates rates();
        void publish();
    }

    interface Instruments {
        List<Listing> registered();
    }

    interface Prices {
        NavigableMap<LocalDate, DailyPrice> load(Listing listing);
        void save(Listing listing, NavigableMap<LocalDate, DailyPrice> history);
    }

    interface Rates {
        NavigableMap<LocalDate, BigDecimal> load();
        void save(NavigableMap<LocalDate, BigDecimal> history);
    }
}
