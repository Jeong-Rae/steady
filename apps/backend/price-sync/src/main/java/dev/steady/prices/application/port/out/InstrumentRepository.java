package dev.steady.prices.application.port.out;

import dev.steady.prices.domain.Listing;
import java.util.List;

public interface InstrumentRepository {
    List<Listing> registered();
}
