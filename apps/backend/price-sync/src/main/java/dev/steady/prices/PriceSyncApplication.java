package dev.steady.prices;

import dev.steady.prices.adapter.in.job.PriceSyncJob;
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
            context.getBean(PriceSyncJob.class).run();
        }
    }
}
