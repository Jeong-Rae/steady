package dev.steady.prices;

import dev.steady.prices.adapter.in.job.PriceSyncJob;
import dev.steady.prices.adapter.out.provider.KisPrices;
import dev.steady.prices.application.port.out.PriceSource;
import java.nio.file.Path;
import java.io.IOException;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class PriceSyncApplication {
    public static void main(String[] args) throws IOException, InterruptedException {
        var context = SpringApplication.run(PriceSyncApplication.class, args);
        boolean runOnce = "-".equals(context.getEnvironment().getProperty("prices.cron"));
        if (!runOnce) {
            return;
        }

        try (context) {
            var directory = context.getEnvironment().getProperty("prices.directory", "");
            if (directory.isBlank()) {
                context.getBean(PriceSyncJob.class).run();
            } else if (context.getBean(PriceSource.class) instanceof KisPrices kis) {
                kis.collect(Path.of(directory));
            } else {
                throw new IllegalArgumentException("기본 4종 수집에는 KIS가 필요합니다.");
            }
        }
    }
}
