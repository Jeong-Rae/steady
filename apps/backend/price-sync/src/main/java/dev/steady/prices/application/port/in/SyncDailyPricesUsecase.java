package dev.steady.prices.application.port.in;

import java.io.IOException;
import java.time.LocalDate;

public interface SyncDailyPricesUsecase {
    void refresh(LocalDate end) throws IOException, InterruptedException;
}
