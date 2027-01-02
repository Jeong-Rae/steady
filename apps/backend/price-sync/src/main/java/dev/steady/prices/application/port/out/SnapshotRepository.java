package dev.steady.prices.application.port.out;

import dev.steady.prices.domain.price.DailyPrice;
import java.io.IOException;
import java.util.List;

public interface SnapshotRepository {
    List<DailyPrice> load() throws IOException;

    void replace(List<DailyPrice> prices) throws IOException;
}
