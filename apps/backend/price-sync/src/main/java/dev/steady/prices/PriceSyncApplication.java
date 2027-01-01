package dev.steady.prices;

import com.google.cloud.storage.StorageOptions;
import dev.steady.prices.adapter.in.job.PriceSyncJob;
import dev.steady.prices.adapter.out.provider.EcosClient;
import dev.steady.prices.adapter.out.provider.JsonClient;
import dev.steady.prices.adapter.out.provider.KisClient;
import dev.steady.prices.adapter.out.snapshot.CsvSnapshotStore;
import dev.steady.prices.adapter.out.snapshot.GcsObjectStore;
import dev.steady.prices.adapter.out.snapshot.InstrumentRepository;
import dev.steady.prices.adapter.out.snapshot.StoragePublication;
import dev.steady.prices.application.sync.PriceSync;
import dev.steady.prices.application.port.out.PriceSource;
import dev.steady.prices.application.sync.MarketSync;
import java.nio.file.Path;
import java.time.ZonedDateTime;
import java.util.Arrays;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class PriceSyncApplication {
    public static void main(String[] args) throws Exception {
        boolean storageSync = Arrays.equals(args, new String[]{"storage", "sync"});
        if (storageSync) args = new String[]{"--prices.cron=-", "--prices.provider=kis"};
        else if (args.length > 0 && !args[0].startsWith("--")) throw new IllegalArgumentException("storage sync");
        var context = SpringApplication.run(PriceSyncApplication.class, args);
        boolean runOnce = "-".equals(context.getEnvironment().getProperty("prices.cron"));
        if (!runOnce) {
            return;
        }

        try (context) {
            var directory = context.getEnvironment().getProperty("prices.directory", "");
            if (storageSync) {
                var env = context.getEnvironment();
                var key = env.getRequiredProperty("ECOS_API_KEY");
                if (key.isBlank()) throw new IllegalArgumentException("ECOS_API_KEY를 설정하세요.");
                var rates = new EcosClient(new JsonClient("https://ecos.bok.or.kr"), key);
                var kis = (KisClient) context.getBean(PriceSource.class);
                try (var storage = StorageOptions.getDefaultInstance().getService()) {
                    var store = new GcsObjectStore(storage, env.getProperty("STEADY_BUCKET", "dusst-steady-prices"));
                    var publication = new StoragePublication(store, InstrumentRepository.bundled());
                    new MarketSync(publication, kis.session(), rates).run(ZonedDateTime.now());
                }
            } else if (directory.isBlank()) {
                context.getBean(PriceSyncJob.class).run();
            } else if (context.getBean(PriceSource.class) instanceof KisClient kis) {
                var market = kis.session();
                var now = ZonedDateTime.now();
                for (var listing : InstrumentRepository.bundled().registered()) {
                    var file = Path.of(directory).resolve(listing.symbol() + ".csv");
                    new PriceSync(market.prices(listing), new CsvSnapshotStore(file)).snapshot(listing.closedDay(now));
                }
            } else {
                throw new IllegalArgumentException("기본 4종 수집에는 KIS가 필요합니다.");
            }
        }
    }
}
