package dev.steady.prices.application.sync;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import dev.steady.prices.adapter.out.snapshot.SnapshotRepositoryAdapter;
import dev.steady.prices.application.port.in.SyncDailyPricesUsecase;
import dev.steady.prices.application.port.out.PriceSource;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;

final class SyncOperator {
    private static final String HEADER = "date,open,high,low,close,volume";
    private final Path snapshot;
    private final SyncDailyPricesUsecase sync;

    SyncOperator(Path directory, PriceSource source) {
        snapshot = directory.resolve("005930.csv");
        sync = new PriceSync(source, new SnapshotRepositoryAdapter(snapshot));
    }

    void hasPrices(String row) throws IOException {
        Files.writeString(snapshot, HEADER + "\n" + row + "\n");
    }

    void canRefresh(LocalDate end, String... expectedRows) throws IOException, InterruptedException {
        sync.refresh(end);

        var rows = Files.readAllLines(snapshot);
        assertThat(rows.getFirst()).isEqualTo(HEADER);
        assertThat(rows.subList(1, rows.size())).containsExactly(expectedRows);
    }

    void cannotRefresh(LocalDate end, Class<? extends Exception> failure, String reason) throws IOException {
        var before = Files.readAllBytes(snapshot);

        assertThatThrownBy(() -> sync.refresh(end)).isInstanceOf(failure).hasMessageContaining(reason);
        assertThat(Files.readAllBytes(snapshot)).isEqualTo(before);
    }
}
