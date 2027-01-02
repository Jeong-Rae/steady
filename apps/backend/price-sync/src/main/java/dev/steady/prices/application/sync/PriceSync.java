package dev.steady.prices.application.sync;

import dev.steady.prices.application.port.in.SyncDailyPricesUsecase;
import dev.steady.prices.application.port.out.PriceSource;
import dev.steady.prices.application.port.out.SnapshotRepository;
import dev.steady.prices.domain.history.DailyPriceHistory;
import java.io.IOException;
import java.time.LocalDate;

public record PriceSync(PriceSource source, SnapshotRepository snapshots) implements SyncDailyPricesUsecase {
    @Override
    public void refresh(LocalDate end) throws IOException, InterruptedException {
        var start = end.minusYears(5);
        var history = DailyPriceHistory.collectBetween(start, end);
        source.fetch(start, end, history::add);

        var prices = history.mergeWith(snapshots.load());
        snapshots.replace(prices);
        System.out.printf("%s ~ %s 일봉 %d건 저장%n", prices.getFirst().date(), prices.getLast().date(), prices.size());
    }

    public void snapshot(LocalDate end) throws IOException, InterruptedException {
        var start = end.minusYears(10);
        var history = DailyPriceHistory.collectBetween(start, end);
        source.fetch(start, end, history::add);
        var prices = history.mergeWith(java.util.List.of());
        if (prices.getFirst().date().isAfter(start.plusDays(10)) || prices.getLast().date().isBefore(end.minusDays(10))) {
            throw new IOException("10년 일봉의 시작일과 종료일을 확인하세요.");
        }
        snapshots.replace(prices);
    }
}
