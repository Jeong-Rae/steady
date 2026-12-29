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
    private final PriceSource source;
    private final Path file;

    public static void main(String[] args) throws IOException, InterruptedException {
        var context = SpringApplication.run(PriceSyncApplication.class, args);
        boolean runOnce = "-".equals(context.getEnvironment().getProperty("prices.cron"));
        if (!runOnce) {
            return;
        }

        try (context) {
            var app = context.getBean(PriceSyncApplication.class);
            var directory = context.getEnvironment().getProperty("prices.directory", "");
            if (directory.isBlank()) {
                app.run();
            } else if (app.source instanceof KisPrices kis) {
                kis.collect(Path.of(directory));
            } else {
                throw new IllegalArgumentException("기본 4종 수집에는 KIS가 필요합니다.");
            }
        }
    }

    PriceSyncApplication(@Value("${prices.provider}") String provider,
                         @Value("${prices.kis.app-key}") String key,
                         @Value("${prices.kis.app-secret}") String secret,
                         @Value("${prices.open-data.service-key}") String serviceKey,
                         @Value("${prices.file}") Path file) {
        source = switch (provider) {
            case "kis" -> new KisPrices(new JsonClient("https://openapi.koreainvestment.com:9443"),
                    required(key, "KIS_APP_KEY"), required(secret, "KIS_APP_SECRET"));
            case "open-data" -> new OpenDataPrices(new JsonClient("https://apis.data.go.kr"),
                    required(serviceKey, "OPEN_DATA_STOCK_SERVICE_KEY"));
            default -> throw new IllegalArgumentException("PRICE_PROVIDER에 kis 또는 open-data를 지정하세요.");
        };
        this.file = file;
    }

    @Scheduled(cron = "${prices.cron}", zone = "Asia/Seoul")
    public void run() throws IOException, InterruptedException {
        new PriceSync(source, file).refresh(LocalDate.now(ZoneId.of("Asia/Seoul")));
    }

    private static String required(String value, String name) {
        if (value.isBlank()) {
            throw new IllegalArgumentException(name + "를 설정하세요.");
        }
        return value;
    }
}
