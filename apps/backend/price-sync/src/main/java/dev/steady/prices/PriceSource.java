package dev.steady.prices;

import java.io.IOException;
import java.time.LocalDate;
import java.util.function.Consumer;

interface PriceSource {
    String SYMBOL = "005930";

    void fetch(LocalDate start, LocalDate end, Consumer<DailyPrice> accept)
            throws IOException, InterruptedException;
}
