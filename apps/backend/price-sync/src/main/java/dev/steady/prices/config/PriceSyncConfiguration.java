package dev.steady.prices.config;

import dev.steady.prices.adapter.out.provider.JsonClient;
import dev.steady.prices.adapter.out.provider.KisClient;
import dev.steady.prices.adapter.out.provider.OpenDataPrices;
import dev.steady.prices.adapter.out.snapshot.SnapshotRepositoryAdapter;
import dev.steady.prices.application.port.in.SyncDailyPricesUsecase;
import dev.steady.prices.application.port.out.PriceSource;
import dev.steady.prices.application.sync.PriceSync;
import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class PriceSyncConfiguration {
    @Bean
    PriceSource priceSource(
            @Value("${prices.provider}") String provider,
            @Value("${prices.kis.app-key}") String key,
            @Value("${prices.kis.app-secret}") String secret,
            @Value("${prices.open-data.service-key}") String serviceKey) {
        return switch (provider) {
            case "kis" -> new KisClient(new JsonClient("https://openapi.koreainvestment.com:9443"),
                    required(key, "KIS_APP_KEY"), required(secret, "KIS_APP_SECRET"));
            case "open-data" -> new OpenDataPrices(new JsonClient("https://apis.data.go.kr"),
                    required(serviceKey, "OPEN_DATA_STOCK_SERVICE_KEY"));
            default -> throw new IllegalArgumentException("PRICE_PROVIDER에 kis 또는 open-data를 지정하세요.");
        };
    }

    @Bean
    SyncDailyPricesUsecase syncDailyPrices(PriceSource source, @Value("${prices.file}") Path file) {
        return new PriceSync(source, new SnapshotRepositoryAdapter(file));
    }

    private static String required(String value, String name) {
        boolean isMissing = value.isBlank();
        if (isMissing) {
            throw new IllegalArgumentException(name + "를 설정하세요.");
        }
        return value;
    }
}
