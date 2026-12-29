package dev.steady.prices.application.sync;

import dev.steady.prices.application.port.in.SyncDailyPricesUsecase;
import dev.steady.prices.application.port.out.PriceSource;
import dev.steady.prices.application.port.out.SnapshotStore;
import dev.steady.prices.domain.history.DailyPriceHistory;
import java.io.IOException;
import java.time.LocalDate;

public record PriceSync(PriceSource source, SnapshotStore snapshots) implements SyncDailyPricesUsecase {
    @Override
    public void refresh(LocalDate end) throws IOException, InterruptedException {
        var start = end.minusYears(5);
        var history = new DailyPriceHistory(start, end);
        source.fetch(start, end, history::add);

        var prices = history.mergeWith(snapshots.load());
        snapshots.replace(prices);
        System.out.printf("%s ~ %s 일봉 %d건 저장%n", prices.getFirst().date(), prices.getLast().date(), prices.size());
    }
}
