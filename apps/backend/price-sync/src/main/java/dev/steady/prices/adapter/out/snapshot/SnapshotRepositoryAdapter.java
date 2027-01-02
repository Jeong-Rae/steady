package dev.steady.prices.adapter.out.snapshot;

import dev.steady.prices.application.port.out.SnapshotRepository;
import dev.steady.prices.domain.price.DailyPrice;
import java.io.IOException;
import java.nio.file.Path;
import java.util.List;

public final class SnapshotRepositoryAdapter implements SnapshotRepository {
    private final FilesystemCsvRepository csv;

    public SnapshotRepositoryAdapter(Path file) {
        this.csv = new FilesystemCsvRepository(file);
    }

    @Override
    public List<DailyPrice> load() throws IOException {
        return csv.readRows().stream().map(DailyPriceCsv::parse).toList();
    }

    @Override
    public void replace(List<DailyPrice> prices) throws IOException {
        csv.replace(DailyPriceCsv.HEADER, prices.stream().map(DailyPriceCsv::format));
    }
}
