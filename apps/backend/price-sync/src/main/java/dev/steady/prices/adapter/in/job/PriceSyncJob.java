package dev.steady.prices.adapter.in.job;

import dev.steady.prices.application.port.in.SyncDailyPricesUsecase;
import java.io.IOException;
import java.time.LocalDate;
import java.time.ZoneId;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public record PriceSyncJob(SyncDailyPricesUsecase sync) {
    @Scheduled(cron = "${prices.cron}", zone = "Asia/Seoul")
    public void run() throws IOException, InterruptedException {
        sync.refresh(LocalDate.now(ZoneId.of("Asia/Seoul")));
    }
}
