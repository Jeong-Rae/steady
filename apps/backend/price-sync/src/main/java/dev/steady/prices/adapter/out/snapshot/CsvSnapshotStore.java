package dev.steady.prices.adapter.out.snapshot;

import dev.steady.prices.application.port.out.SnapshotStore;
import dev.steady.prices.domain.price.DailyPrice;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.List;

public final class CsvSnapshotStore implements SnapshotStore {
    private final Path file;

    public CsvSnapshotStore(Path file) {
        this.file = file;
    }

    @Override
    public List<DailyPrice> load() throws IOException {
        boolean hasSnapshot = Files.exists(file);
        if (!hasSnapshot) {
            return List.of();
        }
        try (var lines = Files.lines(file)) {
            return lines.skip(1).map(CsvSnapshotStore::parse).toList();
        }
    }

    @Override
    public void replace(List<DailyPrice> prices) throws IOException {
        var temp = Files.createTempFile(file.toAbsolutePath().getParent(), "prices-", ".tmp");
        try {
            try (var writer = Files.newBufferedWriter(temp)) {
                writer.write("date,open,high,low,close,volume\n");
                for (var price : prices) {
                    writer.write(format(price) + "\n");
                }
            }
            Files.move(temp, file, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(temp);
        }
    }

    public static DailyPrice parse(String line) {
        var fields = line.split(",", -1);
        boolean hasExpectedColumns = fields.length == 6;
        if (!hasExpectedColumns) {
            throw new IllegalArgumentException("일봉 CSV 열 개수가 잘못되었습니다.");
        }
        return new DailyPrice(LocalDate.parse(fields[0]), new BigDecimal(fields[1]), new BigDecimal(fields[2]),
                new BigDecimal(fields[3]), new BigDecimal(fields[4]), Long.parseLong(fields[5]));
    }

    public static String format(DailyPrice price) {
        return price.date() + "," + price.open() + "," + price.high() + "," + price.low() + ","
                + price.close() + "," + price.volume();
    }
}
