package dev.steady.prices;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.SortedMap;
import java.util.TreeMap;

record PriceSync(PriceSource source, Path file) {
    void refresh(LocalDate end) throws IOException, InterruptedException {
        var start = end.minusYears(5);
        var rows = fetchRows(start, end);
        preserveOlderRows(start, rows);
        replaceCsv(rows);
        System.out.printf("%s ~ %s 일봉 %d건 저장%n", rows.firstKey(), rows.lastKey(), rows.size());
    }

    void snapshot(LocalDate end) throws IOException, InterruptedException {
        var start = end.minusYears(10);
        var rows = fetchRows(start, end);
        if (rows.firstKey().isAfter(start.plusDays(10)) || rows.lastKey().isBefore(end.minusDays(10))) {
            throw new IOException("10년 일봉의 시작일과 종료일을 확인하세요. " + file);
        }
        replaceCsv(rows);
        System.out.printf("%s %s ~ %s 일봉 %d건 저장%n", file.getFileName(), rows.firstKey(), rows.lastKey(), rows.size());
    }

    private SortedMap<LocalDate, String> fetchRows(LocalDate start, LocalDate end)
            throws IOException, InterruptedException {
        var rows = new TreeMap<LocalDate, String>();
        source.fetch(start, end, price -> {
            var date = price.date();
            if (date.isBefore(start) || date.isAfter(end)) {
                throw new IllegalArgumentException("조회 범위를 벗어난 거래일입니다. " + date);
            }
            if (rows.putIfAbsent(date, price.csv()) != null) {
                throw new IllegalArgumentException("중복된 거래일입니다. " + date);
            }
        });
        if (rows.isEmpty()) {
            throw new IllegalStateException("조회한 일봉이 없습니다.");
        }
        return rows;
    }

    private void preserveOlderRows(LocalDate start, SortedMap<LocalDate, String> rows) throws IOException {
        if (!Files.exists(file)) {
            return;
        }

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

    private void replaceCsv(SortedMap<LocalDate, String> rows) throws IOException {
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
    }
}
