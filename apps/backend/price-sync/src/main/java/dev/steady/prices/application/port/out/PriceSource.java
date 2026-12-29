package dev.steady.prices.application.port.out;

import dev.steady.prices.domain.price.DailyPrice;
import java.io.IOException;
import java.time.LocalDate;
import java.util.function.Consumer;

public interface PriceSource {
    String SYMBOL = "005930";

    void fetch(LocalDate start, LocalDate end, Consumer<DailyPrice> accept)
            throws IOException, InterruptedException;
}
