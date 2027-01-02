package dev.steady.prices;

import com.google.cloud.storage.StorageOptions;
import dev.steady.prices.adapter.in.job.PriceSyncJob;
import dev.steady.prices.adapter.out.provider.EcosClient;
import dev.steady.prices.adapter.out.provider.JsonClient;
import dev.steady.prices.adapter.out.provider.KisClient;
import dev.steady.prices.adapter.out.snapshot.GcsObjectStore;
import dev.steady.prices.adapter.out.snapshot.InstrumentRepositoryAdapter;
import dev.steady.prices.adapter.out.snapshot.SnapshotRepositoryAdapter;
import dev.steady.prices.adapter.out.snapshot.StoragePublication;
import dev.steady.prices.application.port.out.PriceSource;
import dev.steady.prices.application.sync.MarketSync;
import dev.steady.prices.application.sync.PriceSync;
import java.nio.file.Path;
import java.time.ZonedDateTime;
import java.util.Arrays;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class PriceSyncApplication {
    private enum RunMode { STORAGE_SYNC, LOCAL_SYNC, COLLECT }

    public static void main(String[] args) throws Exception {
        boolean isStorageSync = Arrays.equals(args, new String[]{"storage", "sync"});
        boolean hasCommand = args.length > 0 && !args[0].startsWith("--");
        boolean isUnknownCommand = hasCommand && !isStorageSync;
        if (isUnknownCommand) throw new IllegalArgumentException("storage sync");

        var options = isStorageSync ? new String[]{"--prices.cron=-", "--prices.provider=kis"} : args;
        var context = SpringApplication.run(PriceSyncApplication.class, options);
        var env = context.getEnvironment();
        boolean isScheduled = !"-".equals(env.getProperty("prices.cron"));
        if (isScheduled) return;

        try (context) {
            var directory = env.getProperty("prices.directory", "");
            switch (mode(isStorageSync, directory)) {
                case STORAGE_SYNC -> syncStorage(context);
                case LOCAL_SYNC -> context.getBean(PriceSyncJob.class).run();
                case COLLECT -> collect(kisClient(context), Path.of(directory));
            }
        }
    }

    private static RunMode mode(boolean isStorageSync, String directory) {
        if (isStorageSync) return RunMode.STORAGE_SYNC;
        boolean hasDestination = !directory.isBlank();
        return hasDestination ? RunMode.COLLECT : RunMode.LOCAL_SYNC;
    }

    private static void syncStorage(ConfigurableApplicationContext context) throws Exception {
        var env = context.getEnvironment();
        var key = env.getRequiredProperty("ECOS_API_KEY");
        boolean isKeyMissing = key.isBlank();
        if (isKeyMissing) throw new IllegalArgumentException("ECOS_API_KEY를 설정하세요.");

        var rates = new EcosClient(new JsonClient("https://ecos.bok.or.kr"), key);
        var kis = kisClient(context);
        try (var storage = StorageOptions.getDefaultInstance().getService()) {
            var store = new GcsObjectStore(storage, env.getProperty("STEADY_BUCKET", "dusst-steady-prices"));
            var publication = new StoragePublication(store, InstrumentRepositoryAdapter.bundled());
            new MarketSync(publication, kis.session(), rates).run(ZonedDateTime.now());
        }
    }

    private static void collect(KisClient kis, Path directory) throws Exception {
        var market = kis.session();
        var now = ZonedDateTime.now();
        for (var listing : InstrumentRepositoryAdapter.bundled().registered()) {
            var file = directory.resolve(listing.symbol() + ".csv");
            new PriceSync(market.prices(listing), new SnapshotRepositoryAdapter(file)).snapshot(listing.closedDay(now));
        }
    }

    private static KisClient kisClient(ConfigurableApplicationContext context) {
        return switch (context.getBean(PriceSource.class)) {
            case KisClient kis -> kis;
            default -> throw new IllegalArgumentException("기본 4종 수집에는 KIS가 필요합니다.");
        };
    }
}
