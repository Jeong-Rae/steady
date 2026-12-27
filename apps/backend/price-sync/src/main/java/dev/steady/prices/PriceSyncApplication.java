package dev.steady.prices;

import java.io.IOException;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.ZoneId;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

@SpringBootApplication
@EnableScheduling
public class PriceSyncApplication {
    private final PriceSync sync;

    public static void main(String[] args) throws IOException, InterruptedException {
        var context = SpringApplication.run(PriceSyncApplication.class, args);
        boolean runOnce = "-".equals(context.getEnvironment().getProperty("prices.cron"));
        if (!runOnce) {
            return;
        }

        try (context) {
            context.getBean(PriceSyncApplication.class).run();
        }
    }

    PriceSyncApplication(@Value("${prices.provider}") String provider,
                         @Value("${prices.kis.app-key}") String key,
                         @Value("${prices.kis.app-secret}") String secret,
                         @Value("${prices.open-data.service-key}") String serviceKey,
                         @Value("${prices.file}") Path file) {
        PriceSource source = switch (provider) {
            case "kis" -> new KisPrices(new JsonClient("https://openapi.koreainvestment.com:9443"),
                    required(key, "KIS_APP_KEY"), required(secret, "KIS_APP_SECRET"));
            case "open-data" -> new OpenDataPrices(new JsonClient("https://apis.data.go.kr"),
                    required(serviceKey, "OPEN_DATA_STOCK_SERVICE_KEY"));
            default -> throw new IllegalArgumentException("PRICE_PROVIDER에 kis 또는 open-data를 지정하세요.");
        };
        sync = new PriceSync(source, file);
    }

    @Scheduled(cron = "${prices.cron}", zone = "Asia/Seoul")
    public void run() throws IOException, InterruptedException {
        sync.refresh(LocalDate.now(ZoneId.of("Asia/Seoul")));
    }

    private static String required(String value, String name) {
        if (value.isBlank()) {
            throw new IllegalArgumentException(name + "를 설정하세요.");
        }
        return value;
    }
}
