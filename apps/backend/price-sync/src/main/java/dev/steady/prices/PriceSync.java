package dev.steady.prices;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.TreeMap;

record PriceSync(PriceSource source, Path file) {
    void refresh(LocalDate end) throws IOException, InterruptedException {
        var start = end.minusYears(5);
        var rows = new TreeMap<LocalDate, String>();
        source.fetch(start, end, price -> {
            var date = price.date();
            if (date.isBefore(start) || date.isAfter(end) || rows.putIfAbsent(date, price.csv()) != null) {
                throw new IllegalArgumentException("조회 범위를 벗어나거나 중복된 거래일입니다. " + date);
            }
        });
        if (rows.isEmpty()) {
            throw new IllegalStateException("조회한 일봉이 없습니다.");
        }
        if (Files.exists(file)) {
            var existing = Files.readAllLines(file);
            for (var line : existing.subList(1, existing.size())) {
                var date = LocalDate.parse(line.split(",", 2)[0]);
                if (date.isBefore(start)) {
                    rows.put(date, line);
                } else if (!rows.containsKey(date)) {
                    throw new IllegalStateException("기존 거래일이 누락되었습니다. " + date);
                }
            }
        }

        var temp = Files.createTempFile(file.toAbsolutePath().getParent(), "prices-", ".tmp");
        try {
            try (var writer = Files.newBufferedWriter(temp)) {
                writer.write("date,open,high,low,close,volume\n");
                for (var row : rows.values()) {
                    writer.write(row + "\n");
                }
            }
            Files.move(temp, file, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(temp);
        }
        System.out.printf("%s ~ %s 일봉 %d건 저장%n", rows.firstKey(), rows.lastKey(), rows.size());
    }
}
